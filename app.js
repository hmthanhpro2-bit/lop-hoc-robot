/* Ứng dụng: ghép robot, giọng nói, bộ não và giao diện lớp học */
(function () {
  const D = window.DATA, $ = s => document.querySelector(s);
  const KEY = 'rl_settings_v1';
  const cfg = Object.assign({ ai: true, provider: 'pollinations', key: '', url: '', model: '', voice: '', rate: 1, autoMic: true, stars: 0, last: 'alex', intro: {} },
    (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} };

  let robot = null, charKey = null, runId = 0, started = false, busy = false, toastT = 0, deferredInstall = null;
  const wrap = $('#robotWrap'), robotEl = $('#robot'), boardEl = $('#boardInner'), heard = $('#heard'), micBtn = $('#mic');

  /* ---------- tiện ích giao diện ---------- */
  function toast(msg, ms) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 3200);
  }
  const EMO_RX = /^[\p{Extended_Pictographic}\s‍️⃣➕➖]+$/u;
  function showBoard(text, emoji) {
    const parts = String(text || '').split('\n').filter(Boolean);
    let html = '', total = parts.join(' ').length;
    parts.forEach((p, i) => {
      const esc = p.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      if (EMO_RX.test(p) && p.length <= 40) html += `<div class="em">${esc}</div>`;
      else html += `<div class="tx${parts.length > 1 && p.length <= 16 && i <= 1 ? ' main' : ''}">${esc}</div>`;
    });
    if (!html) html = `<div class="em">${emoji || '🙂'}</div>`;
    boardEl.className = total > 150 ? 'xs' : total > 80 ? 'sm' : '';
    boardEl.innerHTML = html;
  }
  function setHeard(t, on) { heard.textContent = t ? '🗣️ ' + t : ''; heard.classList.toggle('on', !!(t && on !== false)); }
  function updateNet() {
    const online = navigator.onLine !== false, ai = cfg.ai && online;
    const el = $('#net'); el.textContent = ai ? '🟢 Online · AI' : online ? '🟡 Online' : '📴 Offline';
    el.className = 'pill ' + (ai ? 'on' : 'off');
  }
  function addStars(n) {
    cfg.stars += n; save(); $('#starN').textContent = cfg.stars;
    const p = $('#stars'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
  }
  function buildQuick() {
    const q = $('#quick'); q.innerHTML = '';
    const S = Brain.state; let items = [];
    if (S.quiz) items = [['💡 Gợi ý', 'gợi ý'], ['✅ Đáp án', 'đáp án'], ['⏭ Câu khác', 'tiếp theo'], ['⏹ Dừng', 'dừng lại']];
    else if (S.mode) items = [['⏭ Tiếp theo', 'tiếp theo'], ['🔁 Nghe lại', 'nhắc lại'], ['⏹ Dừng', 'dừng lại']];
    items.forEach(([label, cmd]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.addEventListener('click', () => onUser(cmd, true)); q.appendChild(b);
    });
    document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.id === S.mode));
  }

  /* ---------- robot xuất hiện ---------- */
  function mountRobot(key) {
    if (robot) robot.destroy();
    robot = Robot.create(robotEl, key);
    wrap.style.setProperty('--sc', robot.scale);
    wrap.classList.remove('out'); void wrap.offsetWidth; wrap.classList.add('in');
    charKey = key; cfg.last = key; save();
    document.querySelectorAll('#chars button').forEach(b => b.classList.toggle('on', b.dataset.k === key));
    Brain.setChar(key);
    document.title = D.chars[key].name + ' – Lớp học Robot';
  }
  async function summon(key, thenText) {
    const my = ++runId; Speech.cancel(); Speech.musicStop();
    const first = !cfg.intro[key];
    if (robot && charKey && charKey !== key) { wrap.classList.remove('in'); wrap.classList.add('out'); await sleep(330); }
    if (my !== runId) return;
    mountRobot(key); Speech.sfx('pop');
    cfg.intro[key] = 1; save();
    const plan = Brain.greet(first);
    await play(plan, my);
    if (thenText && my === runId) onUser(thenText, true);
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- phát một kế hoạch (nhiều câu nói) ---------- */
  async function play(plan, myRun) {
    if (!plan || !plan.lines) return;
    const my = myRun || ++runId; if (!myRun) { Speech.cancel(); }
    if (my !== runId) return;
    const c = D.chars[charKey];
    busy = true;
    Speech.micPause(); robot.setListening(false);
    if (plan.stars) addStars(plan.stars);
    const wantLang = plan.expectLang || 'vi-VN';
    buildQuick();
    for (const ln of plan.lines) {
      if (my !== runId) return;
      robot.setEmotion(ln.e); robot.setAction(ln.a || 'idle');
      showBoard(ln.b || ln.t, ln.em);
      if (ln.sfx) Speech.sfx(ln.sfx);
      if (ln.music === 'stop') { Speech.musicStop(); robot.setSinging(false); }
      else if (ln.music) { Speech.musicStart(ln.music); robot.setSinging(true); }
      robot.setTalking(true);
      await Speech.speak(ln.t, { lang: ln.lang || 'vi-VN', pitch: c.pitch + (ln.pitchAdd || 0), rate: (ln.rate || 1) * c.rate });
      if (my !== runId) return;
      robot.setTalking(false);
      await sleep(ln.song ? 80 : 160);
    }
    if (my !== runId) return;
    Speech.musicStop(); robot.setSinging(false);
    robot.setTalking(false); robot.setAction('idle');
    robot.setEmotion(Brain.state.quiz ? 'thinking' : 'happy');
    busy = false;
    buildQuick();
    if (Speech.mic.lang !== wantLang) Speech.micRestartWithLang(wantLang);
    Speech.micResume();
    if (Speech.mic.want) robot.setListening(true);
  }

  /* ---------- xử lý lời người dùng ---------- */
  async function onUser(text, fromButton) {
    text = String(text || '').trim(); if (!text) return;
    if (!started) return;
    setHeard(text);
    const n = Brain.norm(text);
    const ch = Brain.detectChar(n);
    if (ch) {
      const rest = Brain.stripName(n);
      const meaningful = rest.length > 2 && !/^(a|oi|nao|day|dau|ne|oi oi|ban|o day|xin chao|chao|hello|hi)$/.test(rest);
      if (ch !== charKey) { summon(ch, meaningful ? rest : null); return; }
      if (!meaningful) {
        Speech.cancel(); const my = ++runId;
        play({ lines: [{ t: ['Dạ, mình đây ạ!', 'Dạ, bạn gọi mình ạ?', 'Mình nghe nè!'][Math.floor(Math.random() * 3)], e: 'happy', a: 'wave', b: '👋 Dạ?' }] }, my); return;
      }
      text = rest;
    }
    Speech.cancel(); const my = ++runId; Speech.musicStop();
    if (robot) { robot.setTalking(false); robot.setEmotion('thinking'); robot.setAction('think'); }
    let plan = null;
    try { plan = await Brain.handle(text); } catch (e) { console.error(e); }
    if (my !== runId) return;
    if (!plan) return;
    await play(plan, my);
  }

  function runMode(id) {
    if (!started) return;
    Speech.cancel(); Speech.musicStop(); const my = ++runId;
    play(Brain.startMode(id), my);
  }

  /* ---------- micro ---------- */
  function updateMicUI(state) {
    micBtn.classList.remove('on', 'wait', 'off');
    if (state === 'listening') { micBtn.classList.add('on'); if (robot && !busy) robot.setListening(true); }
    else if (state === 'paused') { micBtn.classList.add('wait'); }
    else { micBtn.classList.add('off'); if (robot) robot.setListening(false); }
  }
  function toggleMic() {
    if (!Speech.hasSTT) { toast('Trình duyệt này chưa hỗ trợ nghe giọng nói. Hãy dùng Chrome/Edge hoặc gõ chữ nhé.', 4500); return; }
    if (Speech.mic.want) { Speech.micStop(); setHeard(''); toast('Đã tắt micro'); return; }
    Speech.cancel(); runId++; busy = false;
    Speech.micResume(); Speech.micStart(); robot && robot.setListening(true);
    robot && (robot.setAction('idle'), robot.setTalking(false));
    toast('🎤 Mình đang nghe… hãy nói “Alex ơi”, “Sarah ơi” hoặc “Linda ơi”', 3500);
  }
  Speech.mic.onState = updateMicUI;
  Speech.mic.onInterim = t => setHeard(t);
  Speech.mic.onFinal = (t, alts) => {
    // chọn phương án có tên robot nếu có
    let best = t;
    if (alts && alts.length > 1) { const k = alts.find(a => Brain.detectChar(Brain.norm(a))); if (k) best = k; }
    onUser(best);
  };
  Speech.mic.onError = e => {
    if (e === 'denied') toast('Chưa được phép dùng micro. Hãy bật quyền micro cho trang này, hoặc gõ chữ nhé.', 5000);
    else if (e === 'network') toast('Máy chưa nghe được khi không có mạng. Bạn có thể gõ chữ nhé!', 4500);
    else if (e === 'lang') toast('Thiết bị chưa hỗ trợ nhận giọng tiếng Việt.', 4500);
  };

  /* ---------- cài đặt ---------- */
  function applyBrainCfg() { Brain.setConfig({ on: cfg.ai, provider: cfg.provider, key: cfg.key, url: cfg.url, model: cfg.model }); updateNet(); }
  function fillVoices() {
    const sel = $('#sVoice'); const vs = Speech.getVoices();
    const vi = vs.filter(v => v.lang.toLowerCase().startsWith('vi'));
    sel.innerHTML = '<option value="">Tự động (tiếng Việt)</option>' + vi.map(v => `<option value="${v.voiceURI}">${v.name} (${v.lang})</option>`).join('');
    sel.value = cfg.voice || '';
    if (!vi.length) sel.options[0].textContent = 'Chưa có giọng tiếng Việt – cài trong cài đặt thiết bị';
  }
  function syncSettingsUI() {
    $('#sAI').checked = cfg.ai; $('#sProv').value = cfg.provider; $('#sKey').value = cfg.key; $('#sUrl').value = cfg.url; $('#sModel').value = cfg.model;
    $('#sRate').value = cfg.rate; $('#sRateV').textContent = Number(cfg.rate).toFixed(2); $('#sAutoMic').checked = cfg.autoMic;
    $('#wKey').classList.toggle('hidden', cfg.provider === 'pollinations');
    $('#wUrl').classList.toggle('hidden', cfg.provider !== 'custom');
    $('#sModel').placeholder = cfg.provider === 'gemini' ? 'gemini-flash-latest' : cfg.provider === 'custom' ? 'llama-3.3-70b-versatile' : 'openai-fast';
    fillVoices();
  }
  function bindSettings() {
    $('#btnSet').addEventListener('click', () => { syncSettingsUI(); $('#settings').classList.remove('hidden'); });
    $('#btnClose').addEventListener('click', () => { $('#settings').classList.add('hidden'); });
    $('#settings').addEventListener('click', e => { if (e.target.id === 'settings') $('#settings').classList.add('hidden'); });
    const bind = (id, k, kind) => $(id).addEventListener('input', e => {
      cfg[k] = kind === 'bool' ? e.target.checked : kind === 'num' ? parseFloat(e.target.value) : e.target.value.trim(); save(); applyBrainCfg();
      if (k === 'provider') syncSettingsUI(); if (k === 'rate') { Speech.setRate(cfg.rate); $('#sRateV').textContent = cfg.rate.toFixed(2); }
      if (k === 'voice') Speech.setVoice(cfg.voice);
    });
    bind('#sAI', 'ai', 'bool'); bind('#sProv', 'provider'); bind('#sKey', 'key'); bind('#sUrl', 'url'); bind('#sModel', 'model');
    bind('#sRate', 'rate', 'num'); bind('#sVoice', 'voice'); bind('#sAutoMic', 'autoMic', 'bool');
    $('#btnTest').addEventListener('click', () => { Speech.cancel(); const c = D.chars[charKey || 'alex']; Speech.speak('Xin chào, mình là ' + c.name + '. Bạn nghe rõ không?', { pitch: c.pitch, rate: c.rate }); });
    $('#btnInstall').addEventListener('click', async () => { if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('#btnInstall').classList.add('hidden'); } });
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('#btnInstall').classList.remove('hidden'); });
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) $('#iosHint').textContent = 'Trên iPhone/iPad: bấm nút Chia sẻ trong Safari rồi chọn “Thêm vào Màn hình chính” để cài app.';
    else $('#iosHint').textContent = 'Cài app: dùng menu của Chrome/Edge → “Cài đặt ứng dụng / Thêm vào màn hình chính”. Khóa API chỉ lưu trên thiết bị của bạn.';
    window.addEventListener('online', updateNet); window.addEventListener('offline', updateNet);
  }

  /* ---------- 3D nhẹ theo con trỏ / nghiêng máy ---------- */
  function bindParallax() {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const set = (nx, ny) => { tx = nx; ty = ny; };
    window.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect(); if (!r.width) return;
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), ny = (e.clientY - (r.top + r.height * .3)) / (window.innerHeight / 2);
      set(Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny)));
      robot && robot.look(nx, ny);
    }, { passive: true });
    window.addEventListener('pointerleave', () => { set(0, 0); robot && robot.look(null); });
    window.addEventListener('deviceorientation', e => { if (e.gamma == null) return; set(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 50) / 40))); }, { passive: true });
    (function loop() {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      wrap.style.setProperty('--ry', (cx * 11).toFixed(2) + 'deg'); wrap.style.setProperty('--rx', (-cy * 5).toFixed(2) + 'deg');
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- khởi động ---------- */
  function build() {
    const pick = $('#pick'), chars = $('#chars'), modes = $('#modes');
    ['alex', 'sarah', 'linda'].forEach(k => {
      const c = D.chars[k];
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = Robot.thumb(k) + `<b>${c.name}</b><small>${c.gender} · ${c.age} tuổi</small>`;
      b.addEventListener('click', () => begin(k)); pick.appendChild(b);
      const t = document.createElement('button'); t.type = 'button'; t.dataset.k = k; t.textContent = c.name;
      t.addEventListener('click', () => { if (started && k !== charKey) summon(k); }); chars.appendChild(t);
    });
    D.modes.forEach(m => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.id = m.id; b.setAttribute('role', 'listitem');
      b.innerHTML = `<span>${m.icon}</span>${m.label}`; b.addEventListener('click', () => runMode(m.id)); modes.appendChild(b);
    });
    $('#starN').textContent = cfg.stars;
    micBtn.classList.add('off');
  }
  async function begin(key) {
    if (started) return; started = true;
    $('#start').classList.add('hidden');
    Speech.ensureAC(); Speech.setRate(cfg.rate); Speech.setVoice(cfg.voice);
    // mở khóa TTS trên điện thoại bằng một câu rất ngắn
    try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
    await summon(key);
    if (cfg.autoMic && Speech.hasSTT && !Speech.mic.want) { Speech.micStart(); }
    else if (!Speech.hasSTT) toast('Trình duyệt này không nghe được giọng nói. Bạn hãy gõ chữ hoặc dùng Chrome/Edge nhé.', 5500);
  }

  $('#form').addEventListener('submit', e => { e.preventDefault(); const v = $('#txt').value; $('#txt').value = ''; if (!started) return; onUser(v); });
  micBtn.addEventListener('click', toggleMic);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Speech.cancel(); Speech.musicStop(); Speech.micStop(); runId++; busy = false; } });

  applyBrainCfg(); build(); bindSettings(); bindParallax(); updateNet();
  Speech.setRate(cfg.rate); Speech.setVoice(cfg.voice);

  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  // cầu nối cho kiểm thử
  window.__app = { onUser, summon, runMode, begin, state: () => ({ charKey, started, busy, mode: Brain.state.mode, quiz: !!Brain.state.quiz, stars: cfg.stars }), get robot() { return robot; } };
})();
