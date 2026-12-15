/* MeetSettingsModal: Audio / Video / General settings, shared by home, lobby and meeting. */
(function () {
  'use strict';

  const ICONS = {
    mic: '<svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z"/></svg>',
    cam: '<svg viewBox="0 0 24 24"><path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path d="M19.14 12.94a7.07 7.07 0 0 0 0-1.88l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54a7 7 0 0 0-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.07 7.07 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.61.22l2.39-.96c.5.38 1.04.7 1.62.94l.36 2.54c.04.24.25.42.5.42h3.84c.25 0 .46-.18.5-.42l.36-2.54a7 7 0 0 0 1.62-.94l2.39.96c.22.09.48 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    kbd: '<svg viewBox="0 0 24 24"><path d="M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 8h2v2H8zm0 3h2v2H8zM6 14H4v-2h2zm0-3H4V9h2zm0-3H4V8h2zm9 9H9v-2h6zm1-3h-2v-2h2zm0-3h-2V9h2zm0-3h-2V8h2zm4 6h-2v-2h2zm0-3h-2V9h2zm0-3h-2V8h2z"/></svg>'
  };

  const SHORTCUTS = [
    ['Turn microphone on / off', 'Ctrl + D'],
    ['Turn camera on / off', 'Ctrl + E'],
    ['Turn captions on / off', 'C']
  ];

  class MeetSettingsModal {
    /**
     * opts: {
     *   getRTC(): MeetRTC|null  - when in a meeting, device changes are applied to active connections
     *   onMicChange(deviceId), onCamChange(deviceId), onSpeakerChange(deviceId)
     * }
     */
    constructor(opts) {
      this.opts = opts || {};
      this.el = null;
      this.tab = 'audio';
      this.micStream = null;
      this.camStream = null;
      this.meterCtx = null;
      this.meterRaf = null;
      this.testCtx = null;
      this.selected = {
        mic: localStorage.getItem('meet_mic') || '',
        cam: localStorage.getItem('meet_cam') || '',
        speaker: localStorage.getItem('meet_speaker') || ''
      };
      this.build();
    }

    build() {
      const el = document.createElement('div');
      el.className = 'overlay hidden';
      el.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true" aria-label="Settings">
          <div class="modal-head"><span>Settings</span><button class="icon-btn" data-act="close" aria-label="Close">${ICONS.close}</button></div>
          <div class="settings">
            <div class="settings-tabs">
              <button class="tab-btn active" data-tab="audio">${ICONS.mic}<span>Audio</span></button>
              <button class="tab-btn" data-tab="video">${ICONS.cam}<span>Video</span></button>
              <button class="tab-btn" data-tab="general">${ICONS.gear}<span>General</span></button>
            </div>
            <div class="settings-panel">
              <div data-panel="audio">
                <label for="setMic">Microphone</label>
                <select id="setMic"></select>
                <div class="meter" aria-label="Microphone level"><i id="setMeter"></i></div>
                <label for="setSpk">Speaker</label>
                <select id="setSpk"></select>
                <div style="margin-top:14px"><button class="btn btn-outline" id="setTestSpk">Test speaker</button></div>
                <div class="note" id="setAudioNote"></div>
              </div>
              <div data-panel="video" class="hidden">
                <label for="setCam">Camera</label>
                <select id="setCam"></select>
                <div class="cam-preview"><video id="setPreview" autoplay playsinline muted></video><span id="setPreviewMsg" style="position:absolute"></span></div>
              </div>
              <div data-panel="general" class="hidden">
                <label style="margin-top:0">Keyboard shortcuts</label>
                <table class="shortcut-table">${SHORTCUTS.map((s) => `<tr><td>${s[0]}</td><td><kbd>${s[1]}</kbd></td></tr>`).join('')}</table>
              </div>
            </div>
          </div>
        </div>`;
      document.body.appendChild(el);
      this.el = el;

      el.addEventListener('mousedown', (e) => { if (e.target === el) this.close(); });
      el.querySelector('[data-act=close]').addEventListener('click', () => this.close());
      el.querySelectorAll('.tab-btn').forEach((b) => b.addEventListener('click', () => this.showTab(b.dataset.tab)));
      this.$mic = el.querySelector('#setMic');
      this.$spk = el.querySelector('#setSpk');
      this.$cam = el.querySelector('#setCam');
      this.$meter = el.querySelector('#setMeter');
      this.$preview = el.querySelector('#setPreview');
      this.$previewMsg = el.querySelector('#setPreviewMsg');
      this.$note = el.querySelector('#setAudioNote');

      this.$mic.addEventListener('change', () => this.onMic());
      this.$spk.addEventListener('change', () => this.onSpeaker());
      this.$cam.addEventListener('change', () => this.onCam());
      el.querySelector('#setTestSpk').addEventListener('click', () => this.testSpeaker());
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.isOpen()) this.close(); });
    }

    isOpen() { return !this.el.classList.contains('hidden'); }

    async open(tab) {
      this.el.classList.remove('hidden');
      await this.showTab(tab || this.tab);
    }

    close() {
      this.el.classList.add('hidden');
      this.releaseStreams();
    }

    async showTab(tab) {
      this.tab = tab;
      this.el.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      this.el.querySelectorAll('[data-panel]').forEach((p) => p.classList.toggle('hidden', p.dataset.panel !== tab));
      this.releaseStreams();
      if (tab === 'audio') await this.startAudio();
      else if (tab === 'video') await this.startVideo();
    }

    async enumerate() {
      let devices = [];
      try { devices = await navigator.mediaDevices.enumerateDevices(); } catch (e) { /* */ }
      return devices;
    }

    fill(select, devices, kind, saved, fallbackLabel) {
      select.innerHTML = '';
      const list = devices.filter((d) => d.kind === kind);
      if (!list.length) {
        const o = document.createElement('option');
        o.value = '';
        o.textContent = fallbackLabel;
        select.appendChild(o);
        return;
      }
      list.forEach((d, i) => {
        const o = document.createElement('option');
        o.value = d.deviceId;
        o.textContent = d.label || (fallbackLabel + ' ' + (i + 1));
        select.appendChild(o);
      });
      if (saved && list.some((d) => d.deviceId === saved)) select.value = saved;
    }

    currentMicId() {
      const rtc = this.opts.getRTC && this.opts.getRTC();
      const t = rtc && rtc.localStream && rtc.localStream.getAudioTracks()[0];
      return (t && t.getSettings().deviceId) || this.selected.mic;
    }
    currentCamId() {
      const rtc = this.opts.getRTC && this.opts.getRTC();
      const t = rtc && rtc.localStream && rtc.localStream.getVideoTracks()[0];
      return (t && t.getSettings().deviceId) || this.selected.cam;
    }

    /* ---------- Audio ---------- */
    async startAudio() {
      this.$note.textContent = '';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.$note.textContent = 'Media devices are unavailable. Use HTTPS or localhost.';
        return;
      }
      try {
        const id = this.$mic.value || this.currentMicId();
        const constraints = { audio: id ? { deviceId: { ideal: id } } : true };
        this.micStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e) {
        this.$note.textContent = 'Microphone permission was denied or no microphone was found.';
      }
      const devices = await this.enumerate();
      this.fill(this.$mic, devices, 'audioinput', this.currentMicId(), 'Microphone');
      this.fill(this.$spk, devices, 'audiooutput', this.selected.speaker, 'Default speaker');
      if (!('setSinkId' in HTMLMediaElement.prototype)) {
        this.$spk.disabled = true;
        this.$note.textContent = (this.$note.textContent + ' Speaker selection is not supported in this browser.').trim();
      } else { this.$spk.disabled = false; }
      // If we opened a different device than the selection, restart the stream on selected mic
      if (this.micStream && this.$mic.value && this.micStream.getAudioTracks()[0].getSettings().deviceId !== this.$mic.value) {
        await this.restartMicPreview();
      }
      this.startMeter();
    }

    async restartMicPreview() {
      this.stopMeter();
      if (this.micStream) this.micStream.getTracks().forEach((t) => t.stop());
      try {
        this.micStream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: this.$mic.value } } });
      } catch (e) { this.$note.textContent = 'Could not open the selected microphone.'; this.micStream = null; }
      this.startMeter();
    }

    startMeter() {
      this.stopMeter();
      if (!this.micStream) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.meterCtx = new AC();
      const src = this.meterCtx.createMediaStreamSource(this.micStream);
      const an = this.meterCtx.createAnalyser();
      an.fftSize = 512;
      src.connect(an);
      const data = new Uint8Array(an.fftSize);
      const tick = () => {
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
        const level = Math.min(1, Math.sqrt(sum / data.length) * 4);
        this.$meter.style.width = Math.round(level * 100) + '%';
        this.meterRaf = requestAnimationFrame(tick);
      };
      tick();
    }

    stopMeter() {
      if (this.meterRaf) cancelAnimationFrame(this.meterRaf);
      this.meterRaf = null;
      if (this.meterCtx) { this.meterCtx.close().catch(() => {}); this.meterCtx = null; }
      if (this.$meter) this.$meter.style.width = '0';
    }

    async onMic() {
      const id = this.$mic.value;
      if (!id) return;
      this.selected.mic = id;
      localStorage.setItem('meet_mic', id);
      await this.restartMicPreview();
      if (this.opts.onMicChange) { try { await this.opts.onMicChange(id); } catch (e) { this.$note.textContent = 'Could not switch microphone.'; } }
    }

    async onSpeaker() {
      const id = this.$spk.value;
      this.selected.speaker = id;
      localStorage.setItem('meet_speaker', id);
      if (this.opts.onSpeakerChange) this.opts.onSpeakerChange(id);
    }

    async testSpeaker() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (this.testCtx) { try { this.testCtx.close(); } catch (e) { /* */ } }
      const ctx = new AC();
      this.testCtx = ctx;
      const dest = ctx.createMediaStreamDestination();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      gain.connect(dest);
      const notes = [523.25, 659.25, 783.99];
      const t0 = ctx.currentTime;
      notes.forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        o.connect(gain);
        const s = t0 + i * 0.28;
        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.exponentialRampToValueAtTime(0.35, s + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + 0.26);
        o.start(s);
        o.stop(s + 0.28);
      });
      const audio = new Audio();
      audio.srcObject = dest.stream;
      if (this.$spk.value && audio.setSinkId) { try { await audio.setSinkId(this.$spk.value); } catch (e) { /* */ } }
      try { await audio.play(); } catch (e) { /* */ }
      setTimeout(() => { audio.pause(); audio.srcObject = null; ctx.close().catch(() => {}); }, 1200);
    }

    /* ---------- Video ---------- */
    async startVideo() {
      this.$previewMsg.textContent = '';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.$previewMsg.textContent = 'Camera unavailable. Use HTTPS or localhost.';
        return;
      }
      try {
        const id = this.$cam.value || this.currentCamId();
        this.camStream = await navigator.mediaDevices.getUserMedia({ video: id ? { deviceId: { ideal: id } } : true });
        this.$preview.srcObject = this.camStream;
      } catch (e) {
        this.$previewMsg.textContent = 'Camera permission was denied or no camera was found.';
      }
      const devices = await this.enumerate();
      this.fill(this.$cam, devices, 'videoinput', this.currentCamId(), 'Camera');
      if (this.camStream && this.$cam.value && this.camStream.getVideoTracks()[0].getSettings().deviceId !== this.$cam.value) {
        await this.restartCamPreview();
      }
    }

    async restartCamPreview() {
      if (this.camStream) this.camStream.getTracks().forEach((t) => t.stop());
      try {
        this.camStream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: this.$cam.value } } });
        this.$preview.srcObject = this.camStream;
        this.$previewMsg.textContent = '';
      } catch (e) { this.$previewMsg.textContent = 'Could not open the selected camera.'; }
    }

    async onCam() {
      const id = this.$cam.value;
      if (!id) return;
      this.selected.cam = id;
      localStorage.setItem('meet_cam', id);
      await this.restartCamPreview();
      if (this.opts.onCamChange) { try { await this.opts.onCamChange(id); } catch (e) { this.$previewMsg.textContent = 'Could not switch camera.'; } }
    }

    /* ---------- Cleanup ---------- */
    releaseStreams() {
      this.stopMeter();
      if (this.micStream) { this.micStream.getTracks().forEach((t) => t.stop()); this.micStream = null; }
      if (this.camStream) { this.camStream.getTracks().forEach((t) => t.stop()); this.camStream = null; }
      if (this.$preview) this.$preview.srcObject = null;
    }
  }

  window.MeetSettingsModal = MeetSettingsModal;
  window.MeetShortcuts = SHORTCUTS;
})();
