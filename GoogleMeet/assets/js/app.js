/* Google Meet clone - UI controller for home page and meeting room */
(function () {
  'use strict';

  /* =====================================================================
   * Shared helpers
   * ===================================================================== */
  const P = (d) => '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
  const ICONS = {
    help: P('M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z'),
    keyboard: P('M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 8h2v2H8zm0 3h2v2H8zM6 14H4v-2h2zm0-3H4V9h2zm0-3H4V8h2zm9 9H9v-2h6zm1-3h-2v-2h2zm0-3h-2V9h2zm0-3h-2V8h2zm4 6h-2v-2h2zm0-3h-2V9h2zm0-3h-2V8h2z'),
    feedback: P('M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-7 12h-2v-2h2zm0-4h-2V6h2z'),
    settings: P('M19.14 12.94a7.07 7.07 0 0 0 0-1.88l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54a7 7 0 0 0-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.07 7.07 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.61.22l2.39-.96c.5.38 1.04.7 1.62.94l.36 2.54c.04.24.25.42.5.42h3.84c.25 0 .46-.18.5-.42l.36-2.54a7 7 0 0 0 1.62-.94l2.39.96c.22.09.48 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z'),
    video: P('M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z'),
    link: P('M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z'),
    plus: P('M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z'),
    chevL: P('M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z'),
    chevR: P('M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z'),
    shield: P('M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5zm-2 16-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9z'),
    lock: P('M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0z'),
    people: P('M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05A4.2 4.2 0 0 1 17 16.5V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z'),
    mic: P('M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z'),
    micOff: P('M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23A6.9 6.9 0 0 0 19 11zm-4.02.17c0-.06.02-.11.02-.17V5a3 3 0 0 0-5.94-.6zM4.27 3 3 4.27l6.01 6.01V11a3 3 0 0 0 3 3c.22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52a5.3 5.3 0 0 1-5.3-5.3H5a7 7 0 0 0 6 6.92V21h2v-3.08c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73z'),
    cam: P('M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z'),
    camOff: P('M21 6.5l-4 4V7a1 1 0 0 0-1-1H9.82L21 17.18zM3.27 2 2 3.27 4.73 6H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12c.21 0 .39-.08.55-.18L19.73 21 21 19.73z'),
    cc: P('M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1zm7 0h-1.5v-.5h-2v3h2V13H18v1a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1z'),
    emoji: P('M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm-7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm3.5 7.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z'),
    present: P('M21 3H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 14H3V5h18zm-5-6-4-4-4 4h3v4h2v-4z'),
    hand: P('M21 7a2 2 0 0 0-2-2 2 2 0 0 0-.5.07V4a2 2 0 0 0-2.5-1.94A2 2 0 0 0 14 1a2 2 0 0 0-2 2v.1A2 2 0 0 0 10 3a2 2 0 0 0-2 2v8.5l-1.9-2.63a2 2 0 0 0-3.2 2.4L7.5 21a3 3 0 0 0 2.5 1.35h6.5A4.5 4.5 0 0 0 21 17.85z'),
    record: P('M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0-13C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z'),
    phone: P('M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.99.99 0 0 1-.29-.7c0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28a11.3 11.3 0 0 0-2.67-1.85.99.99 0 0 1-.56-.9v-3.1A15.1 15.1 0 0 0 12 9z'),
    info: P('M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z'),
    chat: P('M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm0 14H6l-2 2V4h16z'),
    close: P('M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'),
    copy: P('M16 1H4a2 2 0 0 0-2 2v14h2V3h12zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11z'),
    addPerson: P('M15 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'),
    send: P('M2.01 21 23 12 2.01 3 2 10l15 2-15 2z'),
    star: P('M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'),
    pin: P('M16 9V4h1V2H7v2h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z'),
    pip: P('M19 7h-8v6h8zm4 12V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18z'),
    fullscreen: P('M7 14H5v5h5v-2H7zm-2-4h2V7h3V5H5zm12 7h-3v2h5v-5h-2zM14 5v2h3v3h2V5z')
  };
  window.MeetIcons = ICONS;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function fillIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach((el) => {
      if (ICONS[el.dataset.icon]) el.innerHTML = ICONS[el.dataset.icon];
    });
  }
  function setIcon(btn, name) { const s = btn.querySelector('[data-icon]'); if (s) { s.dataset.icon = name; s.innerHTML = ICONS[name]; } }

  const NAME_KEY = 'meet_name';
  const getName = () => (localStorage.getItem(NAME_KEY) || 'Google User').trim() || 'Google User';
  const setName = (n) => { n = (n || '').trim().slice(0, 40) || 'Google User'; localStorage.setItem(NAME_KEY, n); return n; };

  function toast(msg, ms) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 3000);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); }
      else { throw new Error('fallback'); }
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (x) { toast('Copy failed'); ta.remove(); return false; }
      ta.remove();
    }
    toast('Link copied to clipboard');
    return true;
  }

  function startClock() {
    const tick = () => {
      const d = new Date();
      const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const full = t + ' • ' + d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
      const c1 = $('clock'); if (c1) c1.textContent = full;
      const c2 = $('clock2'); if (c2) c2.textContent = t;
    };
    tick();
    setInterval(tick, 15000);
  }

  function modal(title, bodyHtml, buttons, cls) {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = '<div class="modal ' + (cls || 'sm') + '" role="dialog" aria-modal="true"><div class="modal-head"><span>' + esc(title) + '</span><button class="icon-btn" data-x aria-label="Close"><span data-icon="close"></span></button></div><div class="modal-body">' + bodyHtml + '</div><div class="modal-foot"></div></div>';
    document.body.appendChild(ov);
    fillIcons(ov);
    const close = () => ov.remove();
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) close(); });
    ov.querySelector('[data-x]').addEventListener('click', close);
    const foot = ov.querySelector('.modal-foot');
    (buttons || []).forEach((b) => {
      const el = document.createElement('button');
      el.className = 'btn ' + (b.cls || 'btn-text');
      el.textContent = b.label;
      el.addEventListener('click', () => { if (b.onClick) b.onClick(ov, close); if (b.close !== false) close(); });
      foot.appendChild(el);
    });
    return { el: ov, close };
  }

  function showShortcuts() {
    const rows = window.MeetShortcuts.map((s) => '<tr><td>' + esc(s[0]) + '</td><td><kbd>' + esc(s[1]) + '</kbd></td></tr>').join('');
    modal('Keyboard shortcuts', '<table class="shortcut-table">' + rows + '</table>', [{ label: 'Close', cls: 'btn-text' }]);
  }

  function showFeedback() {
    modal('Report feedback', '<p class="note" style="margin-top:0">Tell us what you think about Google Meet.</p><textarea class="textarea" id="fbText" maxlength="1000" placeholder="Describe your feedback"></textarea>', [
      { label: 'Cancel' },
      { label: 'Send', cls: 'btn-primary', onClick: (ov) => { const v = ov.querySelector('#fbText').value.trim(); toast(v ? 'Thanks for your feedback!' : 'Nothing to send'); } }
    ]);
  }

  async function api(url, body) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
    let data = null;
    try { data = await res.json(); } catch (e) { /* */ }
    if (!data) throw new Error('Server returned an invalid response');
    return data;
  }

  function closeOnOutside(menus) {
    document.addEventListener('click', (e) => {
      menus.forEach(([menu, btn]) => {
        if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) menu.classList.add('hidden');
      });
    });
  }

  /* =====================================================================
   * HOME PAGE
   * ===================================================================== */
  function initHome() {
    startClock();
    const settings = new window.MeetSettingsModal({});

    // Profile
    const refreshProfile = () => {
      const n = getName();
      $('avatarTop').textContent = n.charAt(0);
      $('avatarBig').textContent = n.charAt(0);
      $('profileName').textContent = n;
      $('nameHint').textContent = n;
      $('nameInput').value = n;
    };
    refreshProfile();
    $('profileBtn').addEventListener('click', () => { $('profileMenu').classList.toggle('hidden'); $('helpMenu').classList.add('hidden'); $('newMenu').classList.add('hidden'); });
    const save = () => { setName($('nameInput').value); refreshProfile(); toast('Name saved'); $('profileMenu').classList.add('hidden'); };
    $('saveNameBtn').addEventListener('click', save);
    $('nameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });

    // Help
    $('helpBtn').addEventListener('click', () => { $('helpMenu').classList.toggle('hidden'); $('profileMenu').classList.add('hidden'); });
    $('shortcutsItem').addEventListener('click', () => { $('helpMenu').classList.add('hidden'); showShortcuts(); });
    $('feedbackItem').addEventListener('click', () => { $('helpMenu').classList.add('hidden'); showFeedback(); });
    $('settingsBtn').addEventListener('click', () => settings.open('audio'));
    closeOnOutside([[$('helpMenu'), $('helpBtn')], [$('profileMenu'), $('profileBtn')], [$('newMenu'), $('newMeetingBtn')]]);

    // New meeting
    $('newMeetingBtn').addEventListener('click', () => { $('newMenu').classList.toggle('hidden'); });
    $('instantItem').addEventListener('click', async () => {
      $('newMenu').classList.add('hidden');
      try {
        const r = await api('api/room.php', { action: 'create' });
        if (!r.ok) throw new Error(r.error);
        location.href = 'room.php?code=' + encodeURIComponent(r.code);
      } catch (e) { toast(e.message || 'Could not start meeting'); }
    });
    $('laterItem').addEventListener('click', async () => {
      $('newMenu').classList.add('hidden');
      try {
        const r = await api('api/room.php', { action: 'create' });
        if (!r.ok) throw new Error(r.error);
        modal('Here\'s your joining info', '<p class="note" style="margin-top:0">Send this to people you want to meet with. Be sure to save it so you can use it later, too.</p><div class="copy-box"><span id="laterLink">' + esc(r.url) + '</span><button class="icon-btn" id="laterCopy" aria-label="Copy link" style="color:var(--text)"><span data-icon="copy"></span></button></div><div class="note">Meeting code: <b>' + esc(r.code) + '</b></div>', [
          { label: 'Close', cls: 'btn-text' }
        ], 'sm');
        fillIcons(document);
        $('laterCopy').addEventListener('click', () => copyText(r.url));
      } catch (e) { toast(e.message || 'Could not create meeting'); }
    });

    // Join
    const input = $('codeInput');
    const joinBtn = $('joinBtn');
    const err = $('joinError');
    const looksLikeUrl = (v) => /[\/:.]/.test(v);
    input.addEventListener('input', () => {
      err.textContent = '';
      let v = input.value;
      if (!looksLikeUrl(v)) {
        const raw = v.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10);
        let f = raw.slice(0, 3);
        if (raw.length > 3) f += '-' + raw.slice(3, 7);
        if (raw.length > 7) f += '-' + raw.slice(7, 10);
        input.value = f;
      }
      joinBtn.disabled = input.value.trim().length < 3;
      joinBtn.classList.toggle('btn-primary', !joinBtn.disabled);
      joinBtn.classList.toggle('btn-text', joinBtn.disabled);
    });
    const join = async () => {
      const v = input.value.trim();
      if (!v) return;
      joinBtn.disabled = true;
      try {
        const r = await api('api/room.php', { action: 'validate', code: v });
        if (!r.ok) { err.textContent = r.error || 'Check your meeting code'; joinBtn.disabled = false; return; }
        location.href = 'room.php?code=' + encodeURIComponent(r.code);
      } catch (e) { err.textContent = 'Could not reach the server. Try again.'; joinBtn.disabled = false; }
    };
    joinBtn.addEventListener('click', join);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') join(); });

    // Carousel
    const slides = Array.from(document.querySelectorAll('.slide'));
    const dots = $('dots');
    let idx = 0, hover = false;
    slides.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Slide ' + (i + 1));
      d.addEventListener('click', () => go(i));
      dots.appendChild(d);
    });
    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === idx));
      Array.from(dots.children).forEach((d, k) => d.classList.toggle('active', k === idx));
    }
    $('prevSlide').addEventListener('click', () => go(idx - 1));
    $('nextSlide').addEventListener('click', () => go(idx + 1));
    const car = $('carousel');
    car.addEventListener('mouseenter', () => { hover = true; });
    car.addEventListener('mouseleave', () => { hover = false; });
    setInterval(() => { if (!hover) go(idx + 1); }, 5000);
  }

  /* =====================================================================
   * MEETING ROOM
   * ===================================================================== */
  function initRoom() {
    startClock();
    const body = document.body;
    const code = body.dataset.code;
    const link = body.dataset.link;

    let localStream = null;     // camera + mic (same object handed to MeetRTC)
    let micOn = true, camOn = true;
    let sig = null, rtc = null;
    let inMeeting = false;
    let participants = [];      // latest list from server
    const tiles = new Map();    // id -> {el, video, ...}
    let pinnedId = null;
    let speakingId = null;
    let handUp = false;
    let ccOn = false, recognition = null, lastInterim = 0;
    let recorder = null, recChunks = [], recTimer = null, recStart = 0;
    let unread = 0;
    let openDrawer = null;
    let speakerId = localStorage.getItem('meet_speaker') || '';
    const captionTimers = new Map();

    /* ---------- Settings ---------- */
    const settings = new window.MeetSettingsModal({
      getRTC: () => (rtc || { localStream }),
      onMicChange: (id) => switchDevice('audio', id),
      onCamChange: (id) => switchDevice('video', id),
      onSpeakerChange: (id) => { speakerId = id; applySink(); }
    });

    async function switchDevice(kind, id) {
      if (rtc) {
        if (kind === 'audio') { await rtc.switchMic(id); rtc.watchAudio('local', localStream); }
        else { await rtc.switchCamera(id); renderLocalVideo(); }
        return;
      }
      if (!localStream) return;
      const c = kind === 'audio' ? { audio: { deviceId: { exact: id } } } : { video: { deviceId: { exact: id } } };
      const s = await navigator.mediaDevices.getUserMedia(c);
      const nt = s.getTracks()[0];
      const old = kind === 'audio' ? localStream.getAudioTracks() : localStream.getVideoTracks();
      nt.enabled = kind === 'audio' ? micOn : camOn;
      old.forEach((t) => { t.stop(); localStream.removeTrack(t); });
      localStream.addTrack(nt);
      if (kind === 'video') lobbyAttach();
    }

    function applySink() {
      if (!speakerId) return;
      document.querySelectorAll('.tile video').forEach((v) => { if (v.setSinkId) v.setSinkId(speakerId).catch(() => {}); });
    }

    /* =================== LOBBY =================== */
    const lobbyVideo = $('lobbyVideo');
    const lobbyName = $('lobbyName');
    lobbyName.value = getName();
    $('lobbyNameTag').textContent = '';

    async function lobbyInit() {
      localStream = new MediaStream();
      const status = $('lobbyStatus');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        status.textContent = 'Camera and microphone need a secure context (HTTPS or localhost).';
        status.classList.add('err');
        micOn = false; camOn = false;
      } else {
        const msgs = [];
        try {
          const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: { echoCancellation: true, noiseSuppression: true } });
          s.getTracks().forEach((t) => localStream.addTrack(t));
        } catch (e) {
          // Try individually so one missing device doesn't block the other
          try { const v = await navigator.mediaDevices.getUserMedia({ video: true }); v.getTracks().forEach((t) => localStream.addTrack(t)); } catch (x) { msgs.push('camera'); camOn = false; }
          try { const a = await navigator.mediaDevices.getUserMedia({ audio: true }); a.getTracks().forEach((t) => localStream.addTrack(t)); } catch (x) { msgs.push('microphone'); micOn = false; }
        }
        if (msgs.length) {
          status.textContent = 'Could not access your ' + msgs.join(' and ') + '. Check browser permissions; you can still join.';
          status.classList.add('err');
        }
      }
      lobbyAttach();
      updateLobbyUI();
    }

    function lobbyAttach() {
      lobbyVideo.srcObject = localStream;
      lobbyVideo.play().catch(() => {});
    }

    function applyTrackState() {
      if (!localStream) return;
      localStream.getAudioTracks().forEach((t) => { t.enabled = micOn; });
      localStream.getVideoTracks().forEach((t) => { t.enabled = camOn; });
    }

    function updateLobbyUI() {
      const m = $('lobbyMic'), c = $('lobbyCam');
      m.classList.toggle('off', !micOn);
      c.classList.toggle('off', !camOn);
      setIcon(m, micOn ? 'mic' : 'micOff');
      setIcon(c, camOn ? 'cam' : 'camOff');
      m.title = micOn ? 'Turn off microphone (Ctrl + D)' : 'Turn on microphone (Ctrl + D)';
      c.title = camOn ? 'Turn off camera (Ctrl + E)' : 'Turn on camera (Ctrl + E)';
      const hasVideo = localStream && localStream.getVideoTracks().length > 0;
      $('lobbyOff').classList.toggle('hidden', camOn && hasVideo);
      $('lobbyOff').textContent = hasVideo || camOn ? 'Camera is off' : 'No camera available';
    }

    /** Make sure a track of the given kind exists (user turned device on after it was missing). */
    async function ensureTrack(kind) {
      const has = kind === 'audio' ? localStream.getAudioTracks().length : localStream.getVideoTracks().length;
      if (has) return true;
      try {
        const s = await navigator.mediaDevices.getUserMedia(kind === 'audio' ? { audio: true } : { video: true });
        const t = s.getTracks()[0];
        localStream.addTrack(t);
        if (rtc) {
          if (kind === 'audio') { await rtc.replaceAudioTrack(t); rtc.watchAudio('local', localStream); }
          else if (!rtc.screenStream) await rtc.replaceVideoTrack(t);
        }
        if (!inMeeting) lobbyAttach();
        return true;
      } catch (e) {
        toast('Could not access your ' + (kind === 'audio' ? 'microphone' : 'camera'));
        return false;
      }
    }

    async function toggleMic() {
      const next = !micOn;
      if (next && !(await ensureTrack('audio'))) return;
      micOn = next;
      applyTrackState();
      if (inMeeting) { sig.setMedia(micOn, camOn); updateMeetingUI(); if (!micOn) stopRecognitionOutput(); }
      else updateLobbyUI();
    }
    async function toggleCam() {
      const next = !camOn;
      if (next && !(await ensureTrack('video'))) return;
      camOn = next;
      applyTrackState();
      if (inMeeting) { sig.setMedia(micOn, camOn); updateMeetingUI(); renderLocalVideo(); }
      else updateLobbyUI();
    }

    $('lobbyMic').addEventListener('click', toggleMic);
    $('lobbyCam').addEventListener('click', toggleCam);
    $('lobbySettingsBtn').addEventListener('click', () => settings.open('audio'));
    $('joinNowBtn').addEventListener('click', () => startMeeting(false));
    $('presentNowBtn').addEventListener('click', () => startMeeting(true));
    lobbyName.addEventListener('keydown', (e) => { if (e.key === 'Enter') startMeeting(false); });

    /* =================== MEETING START =================== */
    async function startMeeting(present) {
      if (inMeeting) return;
      const name = setName(lobbyName.value);
      $('joinNowBtn').disabled = true; $('presentNowBtn').disabled = true;
      settings.close();
      applyTrackState();

      sig = new window.MeetSignaling({ room: code, name });
      sig.setMedia(micOn, camOn);
      rtc = new window.MeetRTC(sig);
      rtc.setLocalStream(localStream);
      wireSignaling();
      wireRTC();
      hookScreen();

      try {
        const list = await sig.join({ mic: micOn, cam: camOn });
        participants = list;
      } catch (e) {
        $('lobbyStatus').textContent = 'Could not join the meeting: ' + (e.message || 'server error');
        $('lobbyStatus').classList.add('err');
        $('joinNowBtn').disabled = false; $('presentNowBtn').disabled = false;
        sig.stop();
        Array.from(rtc.analysers.keys()).forEach((k) => rtc.unwatchAudio(k));
        clearInterval(rtc.speakTimer);
        sig = null; rtc = null;
        return;
      }
      inMeeting = true;
      lobbyVideo.srcObject = null;
      $('lobby').classList.add('hidden');
      $('meeting').classList.remove('hidden');
      history.replaceState(null, '', location.href);
      rtc.syncParticipants(participants);
      renderParticipants();
      updateMeetingUI();
      applySink();
      if (present) toggleScreen();
    }

    function wireSignaling() {
      sig.on('participants', (list) => {
        participants = list;
        rtc.syncParticipants(list);
        renderParticipants();
      });
      sig.on('signal', (s) => rtc.handleSignal(s));
      sig.on('user_joined', (ev) => { toast((ev.data.name || 'Someone') + ' joined'); });
      sig.on('user_left', (ev) => {
        toast((ev.data.name || 'Someone') + ' left');
        rtc.removePeer(ev.from);
        if (pinnedId === ev.from) pinnedId = null;
      });
      sig.on('connection_problem', () => toast('Connection problem. Trying to reconnect...', 4000));
      sig.on('rejoined', () => { toast('Reconnected'); });
      sig.on('event', (ev) => {
        const mine = ev.from === sig.clientId;
        const d = ev.data || {};
        switch (ev.type) {
          case 'chat': if (!mine) receiveChat(d); break;
          case 'reaction': if (!mine) floatReaction(d.emoji, d.name); break;
          case 'caption': if (!mine) receiveCaption(ev.from, d); break;
          case 'hand': if (!mine && d.raised) toast(d.name + ' raised a hand'); break;
          case 'screen': if (!mine) toast(d.name + (d.sharing ? ' is presenting' : ' stopped presenting')); break;
        }
      });
    }

    function wireRTC() {
      rtc.on('remoteStream', ({ id, stream }) => {
        const t = tiles.get(id);
        if (t) attachRemote(t, stream);
      });
      rtc.on('peerRemoved', ({ id }) => { /* tile removed through participants sync */ });
      rtc.on('speaking', (id) => { speakingId = id; tiles.forEach((t, tid) => t.el.classList.toggle('speaking', tid === id)); });
    }

    /* =================== TILES / GRID =================== */
    function makeTile(p) {
      const local = p.id === sig.clientId;
      const el = document.createElement('div');
      el.className = 'tile' + (local ? ' local' : '');
      el.dataset.id = p.id;
      el.innerHTML = '<video autoplay playsinline></video><div class="placeholder"><span class="avatar"></span></div><div class="hand-ind hidden">✋</div><div class="mic-ind"><span data-icon="mic"></span></div><div class="name"></div>' +
        '<div class="tile-actions"><button data-a="pin" title="Pin"><span data-icon="pin"></span></button><button data-a="pip" title="Picture-in-picture"><span data-icon="pip"></span></button><button data-a="full" title="Full screen"><span data-icon="fullscreen"></span></button></div>';
      fillIcons(el);
      const video = el.querySelector('video');
      if (local) video.muted = true;
      el.querySelector('[data-a=pin]').addEventListener('click', () => { pinnedId = pinnedId === p.id ? null : p.id; renderParticipants(); });
      el.querySelector('[data-a=pip]').addEventListener('click', () => pip(video));
      el.querySelector('[data-a=full]').addEventListener('click', () => fullscreen(el));
      el.addEventListener('dblclick', () => fullscreen(el));
      const tile = { id: p.id, el, video, local };
      tiles.set(p.id, tile);
      if (local) renderLocalVideoFor(tile);
      else {
        const peer = rtc.peers.get(p.id);
        if (peer) attachRemote(tile, peer.stream);
      }
      applySink();
      return tile;
    }

    function attachRemote(tile, stream) {
      if (tile.video.srcObject !== stream) tile.video.srcObject = stream;
      const play = () => tile.video.play().catch(() => {
        const once = () => { tile.video.play().catch(() => {}); document.removeEventListener('click', once); };
        document.addEventListener('click', once);
      });
      play();
    }

    function renderLocalVideoFor(tile) {
      const sharing = !!(rtc && rtc.screenStream);
      const stream = sharing ? rtc.screenStream : localStream;
      if (tile.video.srcObject !== stream) tile.video.srcObject = stream;
      tile.video.classList.toggle('screen-video', sharing);
      tile.video.play().catch(() => {});
    }
    function renderLocalVideo() { const t = tiles.get(sig && sig.clientId); if (t) { renderLocalVideoFor(t); updateTile(t, participants.find((p) => p.id === t.id)); layoutGrid(); } }

    function updateTile(tile, p) {
      if (!p) return;
      const local = tile.local;
      const sharing = local ? !!(rtc && rtc.screenStream) : p.screen;
      const mic = local ? micOn : p.mic;
      const cam = local ? (camOn && !!(localStream && localStream.getVideoTracks().length)) : p.cam;
      const showVideo = sharing || cam;
      tile.el.classList.toggle('screen-tile', sharing);
      tile.el.querySelector('.placeholder').classList.toggle('hidden', showVideo);
      tile.video.style.visibility = showVideo ? 'visible' : 'hidden';
      tile.el.querySelector('.avatar').textContent = (p.name || '?').charAt(0);
      tile.el.querySelector('.name').textContent = local ? (p.name + ' (You)' + (sharing ? ' • presenting' : '')) : (p.name + (sharing ? ' • presenting' : ''));
      const mi = tile.el.querySelector('.mic-ind');
      mi.classList.toggle('muted', !mic);
      mi.innerHTML = ICONS[mic ? 'mic' : 'micOff'];
      tile.el.querySelector('.hand-ind').classList.toggle('hidden', !(local ? handUp : p.hand));
      tile.el.querySelector('[data-a=pin]').classList.toggle('on', pinnedId === p.id);
      tile.el.classList.toggle('speaking', speakingId === p.id);
    }

    function renderParticipants() {
      if (!sig) return;
      const ids = new Set(participants.map((p) => p.id));
      tiles.forEach((t, id) => { if (!ids.has(id)) { t.video.srcObject = null; t.el.remove(); tiles.delete(id); } });
      participants.forEach((p) => {
        let t = tiles.get(p.id);
        if (!t) t = makeTile(p);
        else if (!t.local) { const peer = rtc.peers.get(p.id); if (peer && t.video.srcObject !== peer.stream) attachRemote(t, peer.stream); }
        updateTile(t, p);
      });
      if (pinnedId && !ids.has(pinnedId)) pinnedId = null;
      arrangeTiles();
      renderPeople();
    }

    function arrangeTiles() {
      const grid = $('videoGrid');
      const order = participants.map((p) => tiles.get(p.id)).filter(Boolean);
      const pinned = pinnedId && order.length > 1 ? tiles.get(pinnedId) : null;
      grid.querySelector('.pin-layout') && grid.querySelector('.pin-layout').remove();
      if (pinned) {
        grid.className = 'video-grid pinned';
        grid.style.gridTemplateColumns = '';
        const layout = document.createElement('div');
        layout.className = 'pin-layout';
        const main = document.createElement('div'); main.className = 'pin-main';
        const strip = document.createElement('div'); strip.className = 'pin-strip';
        layout.append(main, strip);
        main.appendChild(pinned.el);
        order.filter((t) => t !== pinned).forEach((t) => strip.appendChild(t.el));
        order.forEach((t) => { t.el.style.width = ''; t.el.style.height = ''; });
        grid.appendChild(layout);
      } else {
        grid.className = 'video-grid';
        order.forEach((t) => { if (t.el.parentNode !== grid) grid.appendChild(t.el); });
        layoutGrid();
      }
    }

    function layoutGrid() {
      const grid = $('videoGrid');
      if (grid.classList.contains('pinned')) return;
      const items = Array.from(grid.children).filter((c) => c.classList.contains('tile'));
      const n = items.length;
      if (!n) return;
      const W = grid.clientWidth, H = grid.clientHeight, gap = 8;
      let best = 0, bestCols = 1;
      for (let cols = 1; cols <= n; cols++) {
        const rows = Math.ceil(n / cols);
        const w = (W - (cols - 1) * gap) / cols;
        const h = (H - (rows - 1) * gap) / rows;
        const tw = Math.min(w, h * 16 / 9);
        if (tw > best) { best = tw; bestCols = cols; }
      }
      best = Math.max(80, Math.floor(best));
      grid.style.gridTemplateColumns = 'repeat(' + bestCols + ', ' + best + 'px)';
      items.forEach((el) => { el.style.width = best + 'px'; el.style.height = Math.floor(best * 9 / 16) + 'px'; });
    }
    window.addEventListener('resize', () => { if (inMeeting) layoutGrid(); });
    if (window.ResizeObserver) new ResizeObserver(() => { if (inMeeting) layoutGrid(); }).observe($('gridArea'));

    async function pip(video) {
      try {
        if (!document.pictureInPictureEnabled) { toast('Picture-in-picture is not supported in this browser'); return; }
        if (document.pictureInPictureElement === video) { await document.exitPictureInPicture(); return; }
        if (video.readyState < 2) { toast('Video is not ready yet'); return; }
        await video.requestPictureInPicture();
      } catch (e) { toast('Could not open picture-in-picture'); }
    }
    function fullscreen(el) {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (el.requestFullscreen) el.requestFullscreen().catch(() => toast('Full screen is not available'));
      else toast('Full screen is not supported in this browser');
    }

    /* =================== PEOPLE =================== */
    function renderPeople() {
      const q = ($('peopleSearch').value || '').trim().toLowerCase();
      const list = $('peopleList');
      list.innerHTML = '';
      $('peopleBadge').textContent = participants.length;
      const pc = $('peopleCount');
      pc.textContent = participants.length;
      pc.classList.toggle('hidden', participants.length < 1);
      participants.filter((p) => !q || p.name.toLowerCase().includes(q)).forEach((p) => {
        const me = p.id === sig.clientId;
        const mic = me ? micOn : p.mic;
        const hand = me ? handUp : p.hand;
        const row = document.createElement('div');
        row.className = 'person';
        row.innerHTML = '<span class="avatar"></span><span class="pname"></span>' + (hand ? '<span title="Hand raised">✋</span>' : '') + '<span class="mi">' + ICONS[mic ? 'mic' : 'micOff'] + '</span>';
        row.querySelector('.avatar').textContent = p.name.charAt(0);
        row.querySelector('.pname').textContent = p.name + (me ? ' (You)' : '');
        row.querySelector('.mi svg').classList.toggle('off', !mic);
        list.appendChild(row);
      });
    }
    $('peopleSearch').addEventListener('input', renderPeople);

    /* =================== DRAWERS =================== */
    const drawers = { info: $('drawerInfo'), people: $('drawerPeople'), chat: $('drawerChat') };
    function toggleDrawer(name) {
      const next = openDrawer === name ? null : name;
      Object.entries(drawers).forEach(([k, el]) => el.classList.toggle('hidden', k !== next));
      openDrawer = next;
      $('infoBtn').classList.toggle('active', next === 'info');
      $('peopleBtn').classList.toggle('active', next === 'people');
      $('chatBtn').classList.toggle('active', next === 'chat');
      if (next === 'chat') { unread = 0; updateUnread(); const l = $('chatList'); l.scrollTop = l.scrollHeight; setTimeout(() => $('chatInput').focus(), 50); }
      if (next === 'people') renderPeople();
      setTimeout(layoutGrid, 30);
    }
    $('infoBtn').addEventListener('click', () => toggleDrawer('info'));
    $('peopleBtn').addEventListener('click', () => toggleDrawer('people'));
    $('chatBtn').addEventListener('click', () => toggleDrawer('chat'));
    document.querySelectorAll('[data-close-drawer]').forEach((b) => b.addEventListener('click', () => toggleDrawer(openDrawer)));
    $('copyLinkBtn').addEventListener('click', () => copyText(link));
    $('addOthersBtn').addEventListener('click', () => copyText(link));

    /* =================== CHAT =================== */
    let chatEmpty = true;
    function renderChatEmpty() {
      const l = $('chatList');
      l.innerHTML = '<div class="chat-empty">No messages yet<br>Messages can only be seen by people in the call and are deleted when the call ends</div>';
      chatEmpty = true;
    }
    renderChatEmpty();

    function addChat(name, text, mine, ts) {
      const l = $('chatList');
      if (chatEmpty) { l.innerHTML = ''; chatEmpty = false; }
      const m = document.createElement('div');
      m.className = 'msg' + (mine ? ' me' : '');
      const time = new Date(ts || Date.now()).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      m.innerHTML = '<div class="meta"><b></b><span></span></div><div class="bubble"></div>';
      m.querySelector('b').textContent = mine ? 'You' : name;
      m.querySelector('.meta span').textContent = time;
      m.querySelector('.bubble').textContent = text;
      l.appendChild(m);
      l.scrollTop = l.scrollHeight;
    }
    function receiveChat(d) {
      addChat(d.name || 'Someone', d.text || '', false, d.ts);
      if (openDrawer !== 'chat') { unread++; updateUnread(); }
      beep();
    }
    function updateUnread() {
      const c = $('chatCount');
      c.textContent = unread > 99 ? '99+' : unread;
      c.classList.toggle('hidden', unread < 1);
    }
    function sendChat(text) {
      text = text.trim();
      if (!text) return;
      addChat(getName(), text, true, Date.now());
      sig.sendChat(text);
    }
    $('chatForm').addEventListener('submit', (e) => { e.preventDefault(); const i = $('chatInput'); sendChat(i.value); i.value = ''; });
    $('quickEmojis').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sendChat(b.dataset.e); });

    let beepCtx = null;
    function beep() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        beepCtx = beepCtx || new AC();
        if (beepCtx.state === 'suspended') beepCtx.resume();
        const o = beepCtx.createOscillator(), g = beepCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(880, beepCtx.currentTime); o.frequency.setValueAtTime(1175, beepCtx.currentTime + 0.09);
        g.gain.setValueAtTime(0.0001, beepCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.18, beepCtx.currentTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, beepCtx.currentTime + 0.25);
        o.connect(g); g.connect(beepCtx.destination);
        o.start(); o.stop(beepCtx.currentTime + 0.27);
      } catch (e) { /* */ }
    }

    /* =================== REACTIONS =================== */
    $('reactBtn').addEventListener('click', (e) => { e.stopPropagation(); $('reactPop').classList.toggle('hidden'); });
    document.addEventListener('click', (e) => { if (!$('reactPop').contains(e.target)) $('reactPop').classList.add('hidden'); });
    $('reactPop').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const emoji = b.dataset.e;
      floatReaction(emoji, getName() + ' (You)');
      sig.sendReaction(emoji);
      $('reactPop').classList.add('hidden');
    });
    function floatReaction(emoji, name) {
      if (!emoji) return;
      const layer = $('floatLayer');
      const el = document.createElement('div');
      el.className = 'float-emoji';
      el.style.left = (8 + Math.random() * 70) + '%';
      const e = document.createElement('span'); e.className = 'e'; e.textContent = emoji;
      const n = document.createElement('span'); n.className = 'n'; n.textContent = name || '';
      el.append(e, n);
      layer.appendChild(el);
      setTimeout(() => el.remove(), 3500);
    }

    /* =================== HAND =================== */
    function toggleHand() {
      handUp = !handUp;
      sig.setHand(handUp);
      $('handBtn').classList.toggle('on', handUp);
      $('handBtn').title = handUp ? 'Lower hand' : 'Raise hand';
      const t = tiles.get(sig.clientId);
      if (t) updateTile(t, participants.find((p) => p.id === t.id));
      renderPeople();
    }
    $('handBtn').addEventListener('click', toggleHand);

    /* =================== SCREEN SHARE =================== */
    async function toggleScreen() {
      if (rtc.screenStream) { await rtc.stopScreenShare(); return; }
      try {
        await rtc.startScreenShare();
        sig.sendScreen(true);
        onScreenChange();
      } catch (e) {
        if (e && e.name !== 'NotAllowedError' && e.name !== 'AbortError') toast(e.message || 'Could not start screen sharing');
      }
    }
    function onScreenChange() {
      const sharing = !!rtc.screenStream;
      $('screenBtn').classList.toggle('on', sharing);
      $('screenBtn').title = sharing ? 'Stop presenting' : 'Present now';
      renderLocalVideo();
      if (recorder && recorder.state === 'recording') toast('Recording continues with the source it started with');
    }
    $('screenBtn').addEventListener('click', toggleScreen);
    // Wire screen stop (also fired by browser's own "Stop sharing" button)
    const hookScreen = () => {
      rtc.on('screenStopped', () => { sig.sendScreen(false); onScreenChange(); });
    };

    /* =================== CAPTIONS =================== */
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    function toggleCaptions() {
      if (!SR) { toast('Live captions are not supported in this browser'); return; }
      ccOn = !ccOn;
      $('ccBtn').classList.toggle('on', ccOn);
      $('ccBtn').title = ccOn ? 'Turn off captions (C)' : 'Turn on captions (C)';
      if (ccOn) startRecognition(); else { stopRecognition(); $('captions').innerHTML = ''; }
    }
    function startRecognition() {
      recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language || 'en-US';
      recognition.onresult = (ev) => {
        if (!micOn) return;
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          const text = r[0].transcript.trim();
          if (!text) continue;
          showCaption('local', getName() + ' (You)', text);
          const now = Date.now();
          if (r.isFinal || now - lastInterim > 900) { lastInterim = now; sig.sendCaption(text, r.isFinal); }
        }
      };
      recognition.onend = () => { if (ccOn && inMeeting) { try { recognition.start(); } catch (e) { /* */ } } };
      recognition.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { toast('Captions need microphone/speech permission'); ccOn = false; $('ccBtn').classList.remove('on'); }
      };
      try { recognition.start(); } catch (e) { /* */ }
    }
    function stopRecognition() {
      if (recognition) { recognition.onend = null; try { recognition.stop(); } catch (e) { /* */ } recognition = null; }
    }
    function stopRecognitionOutput() { if (ccOn) { const l = $('captions').querySelector('[data-k=local]'); if (l) l.remove(); } }
    function showCaption(key, name, text) {
      if (!ccOn) return;
      const box = $('captions');
      let line = box.querySelector('[data-k="' + key + '"]');
      if (!line) {
        line = document.createElement('div');
        line.className = 'caption-line';
        line.dataset.k = key;
        line.innerHTML = '<b></b><span></span>';
        box.appendChild(line);
        while (box.children.length > 3) box.firstChild.remove();
      }
      line.querySelector('b').textContent = name;
      line.querySelector('span').textContent = text;
      clearTimeout(captionTimers.get(key));
      captionTimers.set(key, setTimeout(() => line.remove(), 4500));
    }
    function receiveCaption(from, d) { showCaption(from, d.name || 'Someone', d.text || ''); }
    $('ccBtn').addEventListener('click', toggleCaptions);

    /* =================== RECORDING =================== */
    function pickMime() {
      const c = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      return c.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
    }
    function startRecording() {
      if (!window.MediaRecorder) { toast('Recording is not supported in this browser'); return; }
      const v = rtc.outgoingVideoTrack, a = rtc.outgoingAudioTrack;
      const tracks = [v, a].filter(Boolean);
      if (!tracks.length) { toast('Nothing to record: no camera, screen or microphone'); return; }
      try {
        const mime = pickMime();
        recorder = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime } : undefined);
      } catch (e) { toast('Could not start recording'); recorder = null; return; }
      recChunks = [];
      recorder.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(recChunks, { type: 'video/webm' });
        recChunks = [];
        if (blob.size) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          a.href = url; a.download = 'meeting-' + code + '-' + stamp + '.webm';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          toast('Recording saved');
        }
      };
      recorder.start(1000);
      recStart = Date.now();
      $('recBadge').classList.remove('hidden');
      $('recBtn').classList.add('on');
      $('recBtn').title = 'Stop recording';
      recTimer = setInterval(() => {
        const s = Math.floor((Date.now() - recStart) / 1000);
        $('recTime').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      }, 500);
    }
    function stopRecording() {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      recorder = null;
      clearInterval(recTimer);
      $('recBadge').classList.add('hidden');
      $('recBtn').classList.remove('on');
      $('recBtn').title = 'Record meeting';
      $('recTime').textContent = '00:00';
    }
    $('recBtn').addEventListener('click', () => { if (recorder && recorder.state === 'recording') stopRecording(); else startRecording(); });

    /* =================== CONTROLS UI =================== */
    function updateMeetingUI() {
      const m = $('micBtn'), c = $('camBtn');
      m.classList.toggle('off', !micOn);
      c.classList.toggle('off', !camOn);
      setIcon(m, micOn ? 'mic' : 'micOff');
      setIcon(c, camOn ? 'cam' : 'camOff');
      m.title = micOn ? 'Turn off microphone (Ctrl + D)' : 'Turn on microphone (Ctrl + D)';
      c.title = camOn ? 'Turn off camera (Ctrl + E)' : 'Turn on camera (Ctrl + E)';
      const t = tiles.get(sig.clientId);
      if (t) updateTile(t, participants.find((p) => p.id === t.id));
      renderPeople();
    }
    $('micBtn').addEventListener('click', toggleMic);
    $('camBtn').addEventListener('click', toggleCam);
    $('settingsBtn').addEventListener('click', () => settings.open('audio'));
    $('leaveBtn').addEventListener('click', leaveMeeting);

    /* =================== LEAVE / EXIT =================== */
    async function leaveMeeting() {
      if (!inMeeting) return;
      inMeeting = false;
      settings.close();
      if (recorder) stopRecording();
      if (ccOn) { ccOn = false; stopRecognition(); }
      if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      const s = sig, r = rtc;
      s.stop();
      r.closeAll();          // stops screen, camera and mic tracks, closes peers
      tiles.forEach((t) => { t.video.srcObject = null; });
      tiles.clear();
      $('videoGrid').innerHTML = '';
      localStream = null; rtc = null; sig = null;
      s.leave();
      $('meeting').classList.add('hidden');
      $('exitScreen').classList.remove('hidden');
      startCountdown();
    }

    let countdownTimer = null;
    function startCountdown() {
      let left = 60;
      $('countdown').textContent = left;
      countdownTimer = setInterval(() => {
        left--;
        $('countdown').textContent = left;
        if (left <= 0) { clearInterval(countdownTimer); location.href = 'index.php'; }
      }, 1000);
    }
    $('rejoinBtn').addEventListener('click', () => { clearInterval(countdownTimer); location.reload(); });
    $('homeBtn').addEventListener('click', () => { clearInterval(countdownTimer); location.href = 'index.php'; });

    const LABELS = ['Very Poor', 'Poor', 'Average', 'Good', 'Excellent'];
    $('stars').addEventListener('click', (e) => {
      const b = e.target.closest('.star');
      if (!b) return;
      const v = parseInt(b.dataset.v, 10);
      document.querySelectorAll('#stars .star').forEach((s) => s.classList.toggle('sel', parseInt(s.dataset.v, 10) <= v));
      $('starLabel').textContent = LABELS[v - 1];
      $('thanks').classList.remove('hidden');
    });

    window.addEventListener('pagehide', () => { if (sig) sig.leaveBeacon(); });

    /* =================== KEYBOARD =================== */
    document.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
      if (e.ctrlKey && !e.altKey && !e.shiftKey && (e.key === 'd' || e.key === 'D')) { e.preventDefault(); if (!$('exitScreen').classList.contains('hidden')) return; toggleMic(); return; }
      if (e.ctrlKey && !e.altKey && !e.shiftKey && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); if (!$('exitScreen').classList.contains('hidden')) return; toggleCam(); return; }
      if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'c' || e.key === 'C') && inMeeting) { toggleCaptions(); }
    });

    lobbyInit();
  }

  /* =====================================================================
   * Boot
   * ===================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    fillIcons(document);
    const page = document.body.dataset.page;
    if (page === 'home') initHome();
    else if (page === 'room') initRoom();
  });
})();
