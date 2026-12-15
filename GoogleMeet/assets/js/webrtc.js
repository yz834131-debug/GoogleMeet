/* MeetRTC: WebRTC mesh manager (perfect negotiation) */
(function () {
  'use strict';

  const ICE = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ]
  };

  class MeetRTC {
    constructor(signaling) {
      this.sig = signaling;
      this.myId = signaling.clientId;
      this.peers = new Map();       // id -> {pc, polite, makingOffer, ignoreOffer, pendingCandidates, stream, screenStream, senders}
      this.localStream = null;      // camera+mic
      this.screenStream = null;     // display capture
      this.handlers = {};
      this.audioCtx = null;
      this.analysers = new Map();   // key -> {analyser, data, source}
      this.speakTimer = null;
      this.speakingId = null;
    }

    on(n, fn) { (this.handlers[n] = this.handlers[n] || []).push(fn); return this; }
    emit(n, d) { (this.handlers[n] || []).forEach((fn) => { try { fn(d); } catch (e) { console.error(e); } }); }

    /* ---------- Local media ---------- */
    setLocalStream(stream) {
      this.localStream = stream;
      this.watchAudio('local', stream);
    }

    get outgoingVideoTrack() {
      if (this.screenStream) return this.screenStream.getVideoTracks()[0] || null;
      return this.localStream ? (this.localStream.getVideoTracks()[0] || null) : null;
    }
    get outgoingAudioTrack() {
      return this.localStream ? (this.localStream.getAudioTracks()[0] || null) : null;
    }

    /* ---------- Peers ---------- */
    ensurePeer(id) {
      if (this.peers.has(id)) return this.peers.get(id);
      const pc = new RTCPeerConnection(ICE);
      const peer = {
        id, pc,
        polite: this.myId < id,   // deterministic politeness
        makingOffer: false,
        ignoreOffer: false,
        pendingCandidates: [],
        remoteDescSet: false,
        stream: new MediaStream(),
        audioSender: null,
        videoSender: null
      };
      this.peers.set(id, peer);

      // Transceivers up-front so track replacement never needs renegotiation.
      const at = this.outgoingAudioTrack;
      const vt = this.outgoingVideoTrack;
      const aTr = pc.addTransceiver(at || 'audio', { direction: 'sendrecv' });
      const vTr = pc.addTransceiver(vt || 'video', { direction: 'sendrecv' });
      peer.audioSender = aTr.sender;
      peer.videoSender = vTr.sender;
      if (this.localStream) {
        try { aTr.sender.setStreams(this.localStream); } catch (e) { /* older browsers */ }
      }

      pc.onicecandidate = (e) => {
        if (e.candidate) this.sig.sendSignal(id, 'candidate', e.candidate.toJSON());
      };
      pc.ontrack = (e) => {
        const track = e.track;
        if (!peer.stream.getTracks().includes(track)) peer.stream.addTrack(track);
        track.onended = () => { try { peer.stream.removeTrack(track); } catch (x) { /* */ } };
        if (track.kind === 'audio') this.watchAudio(id, peer.stream);
        this.emit('remoteStream', { id, stream: peer.stream, track });
      };
      pc.onnegotiationneeded = async () => {
        try {
          peer.makingOffer = true;
          await pc.setLocalDescription();
          this.sig.sendSignal(id, 'offer', { type: pc.localDescription.type, sdp: pc.localDescription.sdp });
        } catch (e) {
          console.warn('negotiation error', e);
        } finally {
          peer.makingOffer = false;
        }
      };
      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === 'failed') {
          try { pc.restartIce(); } catch (e) { /* */ }
        }
        this.emit('connectionState', { id, state: pc.iceConnectionState });
      };
      return peer;
    }

    /** Call for every participant we learn of. Both sides create the peer; negotiation fires via transceivers. */
    connectTo(id) {
      if (id === this.myId) return;
      this.ensurePeer(id);
    }

    async handleSignal(s) {
      const id = s.from;
      if (!id || id === this.myId) return;
      const peer = this.ensurePeer(id);
      const pc = peer.pc;
      try {
        if (s.type === 'offer' || s.type === 'answer') {
          const desc = s.payload;
          const collision = s.type === 'offer' && (peer.makingOffer || pc.signalingState !== 'stable');
          peer.ignoreOffer = !peer.polite && collision;
          if (peer.ignoreOffer) return;
          await pc.setRemoteDescription(desc);
          peer.remoteDescSet = true;
          await this.flushCandidates(peer);
          if (s.type === 'offer') {
            await pc.setLocalDescription();
            this.sig.sendSignal(id, 'answer', { type: pc.localDescription.type, sdp: pc.localDescription.sdp });
          }
        } else if (s.type === 'candidate') {
          if (!peer.remoteDescSet) { peer.pendingCandidates.push(s.payload); return; }
          try { await pc.addIceCandidate(s.payload); } catch (e) { if (!peer.ignoreOffer) console.warn('candidate error', e); }
        }
      } catch (e) {
        console.warn('signal handling error', e);
      }
    }

    async flushCandidates(peer) {
      const list = peer.pendingCandidates.splice(0);
      for (const c of list) {
        try { await peer.pc.addIceCandidate(c); } catch (e) { /* ignore */ }
      }
    }

    removePeer(id) {
      const peer = this.peers.get(id);
      if (!peer) return;
      try { peer.pc.onicecandidate = peer.pc.ontrack = peer.pc.onnegotiationneeded = peer.pc.oniceconnectionstatechange = null; peer.pc.close(); } catch (e) { /* */ }
      this.peers.delete(id);
      this.unwatchAudio(id);
      this.emit('peerRemoved', { id });
    }

    syncParticipants(list) {
      const ids = new Set(list.map((p) => p.id));
      ids.forEach((id) => { if (id !== this.myId && !this.peers.has(id)) this.connectTo(id); });
      Array.from(this.peers.keys()).forEach((id) => { if (!ids.has(id)) this.removePeer(id); });
    }

    /* ---------- Track replacement ---------- */
    async replaceVideoTrack(track) {
      for (const peer of this.peers.values()) {
        try { await peer.videoSender.replaceTrack(track); } catch (e) { console.warn('replace video failed', e); }
      }
    }
    async replaceAudioTrack(track) {
      for (const peer of this.peers.values()) {
        try { await peer.audioSender.replaceTrack(track); } catch (e) { console.warn('replace audio failed', e); }
      }
    }

    setMicEnabled(on) {
      if (this.localStream) this.localStream.getAudioTracks().forEach((t) => { t.enabled = !!on; });
    }
    setCamEnabled(on) {
      if (this.localStream) this.localStream.getVideoTracks().forEach((t) => { t.enabled = !!on; });
    }

    /** Switch microphone to a new deviceId. */
    async switchMic(deviceId) {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: deviceId }, echoCancellation: true, noiseSuppression: true } });
      const nt = s.getAudioTracks()[0];
      const wasEnabled = this.localStream && this.localStream.getAudioTracks()[0] ? this.localStream.getAudioTracks()[0].enabled : true;
      nt.enabled = wasEnabled;
      if (this.localStream) {
        this.localStream.getAudioTracks().forEach((t) => { t.stop(); this.localStream.removeTrack(t); });
        this.localStream.addTrack(nt);
      } else {
        this.localStream = new MediaStream([nt]);
      }
      await this.replaceAudioTrack(nt);
      this.watchAudio('local', this.localStream);
      return nt;
    }

    /** Switch camera to a new deviceId. */
    async switchCamera(deviceId) {
      const s = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      const nt = s.getVideoTracks()[0];
      const wasEnabled = this.localStream && this.localStream.getVideoTracks()[0] ? this.localStream.getVideoTracks()[0].enabled : true;
      nt.enabled = wasEnabled;
      if (this.localStream) {
        this.localStream.getVideoTracks().forEach((t) => { t.stop(); this.localStream.removeTrack(t); });
        this.localStream.addTrack(nt);
      } else {
        this.localStream = new MediaStream([nt]);
      }
      if (!this.screenStream) await this.replaceVideoTrack(nt);
      this.emit('localVideoChanged', this.localStream);
      return nt;
    }

    /* ---------- Screen share ---------- */
    async startScreenShare() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) throw new Error('Screen sharing is not supported in this browser.');
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { cursor: 'always' }, audio: false });
      this.screenStream = stream;
      const track = stream.getVideoTracks()[0];
      track.onended = () => this.stopScreenShare();
      await this.replaceVideoTrack(track);
      this.emit('screenStarted', stream);
      return stream;
    }

    async stopScreenShare() {
      if (!this.screenStream) return;
      const s = this.screenStream;
      this.screenStream = null;
      s.getTracks().forEach((t) => { t.onended = null; t.stop(); });
      const cam = this.localStream ? this.localStream.getVideoTracks()[0] : null;
      await this.replaceVideoTrack(cam || null);
      this.emit('screenStopped');
    }

    /* ---------- Active speaker detection ---------- */
    ctx() {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.audioCtx = new AC();
      }
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
      return this.audioCtx;
    }

    watchAudio(key, stream) {
      if (!stream || !stream.getAudioTracks().length) return;
      const ctx = this.ctx();
      if (!ctx) return;
      this.unwatchAudio(key);
      try {
        const src = ctx.createMediaStreamSource(new MediaStream([stream.getAudioTracks()[0]]));
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        src.connect(analyser);
        this.analysers.set(key, { analyser, src, data: new Uint8Array(analyser.fftSize) });
        this.startSpeakLoop();
      } catch (e) { console.warn('analyser failed', e); }
    }

    unwatchAudio(key) {
      const a = this.analysers.get(key);
      if (!a) return;
      try { a.src.disconnect(); } catch (e) { /* */ }
      this.analysers.delete(key);
    }

    startSpeakLoop() {
      if (this.speakTimer) return;
      this.speakTimer = setInterval(() => {
        let best = null, bestLevel = 0.02;
        const levels = {};
        this.analysers.forEach((a, key) => {
          a.analyser.getByteTimeDomainData(a.data);
          let sum = 0;
          for (let i = 0; i < a.data.length; i++) { const v = (a.data[i] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / a.data.length);
          levels[key] = rms;
          if (rms > bestLevel) { bestLevel = rms; best = key; }
        });
        // local key is only valid if mic is enabled
        if (best === 'local') {
          const t = this.outgoingAudioTrack;
          if (!t || !t.enabled) best = null;
        }
        if (best !== this.speakingId) {
          this.speakingId = best;
          this.emit('speaking', best === 'local' ? this.myId : best);
        }
      }, 200);
    }

    /* ---------- Cleanup ---------- */
    closeAll() {
      Array.from(this.peers.keys()).forEach((id) => this.removePeer(id));
      clearInterval(this.speakTimer);
      this.speakTimer = null;
      Array.from(this.analysers.keys()).forEach((k) => this.unwatchAudio(k));
      if (this.screenStream) { this.screenStream.getTracks().forEach((t) => { t.onended = null; t.stop(); }); this.screenStream = null; }
      if (this.localStream) { this.localStream.getTracks().forEach((t) => t.stop()); this.localStream = null; }
      if (this.audioCtx) { this.audioCtx.close().catch(() => {}); this.audioCtx = null; }
    }
  }

  window.MeetRTC = MeetRTC;
})();
