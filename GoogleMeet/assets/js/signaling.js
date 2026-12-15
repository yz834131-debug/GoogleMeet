/* MeetSignaling: HTTP-polling signaling client for api/signal.php */
(function () {
  'use strict';

  class MeetSignaling {
    constructor(opts) {
      this.room = opts.room;
      this.endpoint = opts.endpoint || 'api/signal.php';
      this.interval = opts.interval || 750;
      this.clientId = opts.clientId || MeetSignaling.makeId();
      this.name = opts.name || 'Google User';
      this.state = { mic: true, cam: true, screen: false, hand: false };
      this.handlers = {};
      this.since = 0;
      this.timer = null;
      this.running = false;
      this.busy = false;
      this.seenEvents = new Set();
      this.failures = 0;
      this.joined = false;
    }

    static makeId() {
      const a = new Uint8Array(12);
      (window.crypto || window.msCrypto).getRandomValues(a);
      return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
    }

    on(name, fn) { (this.handlers[name] = this.handlers[name] || []).push(fn); return this; }
    emit(name, data) { (this.handlers[name] || []).forEach((fn) => { try { fn(data); } catch (e) { console.error(e); } }); }

    async post(body) {
      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ room: this.room, clientId: this.clientId }, body)),
        cache: 'no-store',
        keepalive: body.action === 'leave'
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }

    async join(state) {
      if (state) Object.assign(this.state, state);
      const r = await this.post({ action: 'join', name: this.name, mic: this.state.mic, cam: this.state.cam });
      if (!r.ok) throw new Error(r.error || 'Join failed');
      this.since = r.since || 0;
      this.joined = true;
      this.emit('participants', r.participants || []);
      this.start();
      return r.participants || [];
    }

    start() {
      if (this.running) return;
      this.running = true;
      const loop = async () => {
        if (!this.running) return;
        await this.poll();
        if (this.running) this.timer = setTimeout(loop, this.interval);
      };
      loop();
    }

    stop() {
      this.running = false;
      clearTimeout(this.timer);
      this.timer = null;
    }

    async poll() {
      if (this.busy) return;
      this.busy = true;
      try {
        const r = await this.post({ action: 'heartbeat', since: this.since, state: this.state });
        this.failures = 0;
        if (!r.ok) return;
        if (r.gone) {
          // Removed by server (stale); rejoin transparently.
          await this.post({ action: 'join', name: this.name, mic: this.state.mic, cam: this.state.cam }).then((j) => {
            if (j.ok) { this.since = j.since || this.since; this.emit('rejoined', j.participants || []); this.emit('participants', j.participants || []); }
          });
          return;
        }
        this.since = r.since || this.since;
        if (r.participants) this.emit('participants', r.participants);
        (r.signals || []).forEach((s) => this.emit('signal', s));
        (r.events || []).forEach((ev) => {
          if (this.seenEvents.has(ev.id)) return;
          this.seenEvents.add(ev.id);
          if (this.seenEvents.size > 1000) {
            const first = this.seenEvents.values().next().value;
            this.seenEvents.delete(first);
          }
          this.emit('event', ev);
          if (ev.type === 'user_joined' && ev.from !== this.clientId) this.emit('user_joined', ev);
          if (ev.type === 'user_left' && ev.from !== this.clientId) this.emit('user_left', ev);
        });
      } catch (e) {
        this.failures++;
        if (this.failures === 5) this.emit('connection_problem', e);
      } finally {
        this.busy = false;
      }
    }

    sendSignal(to, type, payload) {
      return this.post({ action: 'signal', to, type, payload }).catch((e) => console.warn('signal failed', e));
    }

    sendEvent(type, data) {
      return this.post({ action: 'event', type, data: data || {} }).catch((e) => console.warn('event failed', e));
    }

    sendChat(text) { return this.sendEvent('chat', { text, ts: Date.now() }); }
    sendReaction(emoji) { return this.sendEvent('reaction', { emoji }); }
    sendCaption(text, final) { return this.sendEvent('caption', { text, final: !!final }); }
    sendScreen(sharing) { this.state.screen = !!sharing; return this.sendEvent('screen', { sharing: !!sharing }); }
    setHand(raised) { this.state.hand = !!raised; return this.sendEvent('hand', { raised: !!raised }); }
    setMedia(mic, cam) { this.state.mic = !!mic; this.state.cam = !!cam; }

    async leave() {
      this.stop();
      if (!this.joined) return;
      this.joined = false;
      try { await this.post({ action: 'leave' }); } catch (e) { /* ignore */ }
    }

    leaveBeacon() {
      if (!this.joined) return;
      try {
        const blob = new Blob([JSON.stringify({ action: 'leave', room: this.room, clientId: this.clientId })], { type: 'application/json' });
        navigator.sendBeacon(this.endpoint, blob);
      } catch (e) { /* ignore */ }
    }
  }

  window.MeetSignaling = MeetSignaling;
})();
