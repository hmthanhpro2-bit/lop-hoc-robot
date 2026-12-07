/* Lớp học Robot – điều phối: gọi tên → robot xuất hiện → trò chuyện rảnh tay bằng giọng nói */
(function () {
  const D = window.DATA, $ = s => document.querySelector(s);
  const KEY = 'rl_settings_v2';
  const DEF_VOICES = { alex: 'Puck', sarah: 'Zephyr', linda: 'Leda' };
  const PLAYRATE = { alex: 1.05, sarah: 1.07, linda: 1.11 };
  const NAMES = { alex: 'Alex', sarah: 'Sarah', linda: 'Linda' };
  const cfg = Object.assign({ ai: true, key: '', chatModel: '', ttsModel: '', voices: {}, sens: 1, sleep: true, stars: 0, memory: '', intro: {} },
    (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
  cfg.voices = Object.assign({}, DEF_VOICES, cfg.voices || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* bộ nhớ bị chặn */ } };

  const wrap = $('#robotWrap'), robotEl = $('#robot'), boardEl = $('#boardInner'), heardEl = $('#heard'), capEl = $('#caption'), orb = $('#orb');
  let robot = null, charKey = null, runId = 0, started = false, busy = false, thinking = false, hearing = false;
  let lastAct = Date.now(), nudged = false, toastT = 0, capT = 0, deferredInstall = null, lastErrSpeak = 0, aiBackoffUntil = 0, wakeLog = [], lastHint = 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const aiOn = () => cfg.ai && AI.mode() !== 'none' && Date.now() >= aiBackoffUntil;

  /* ---------- giao diện ---------- */
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 3400); }
  const EMO_RX = /^[\p{Extended_Pictographic}\s‍️⃣➕➖]+$/u;
  function showBoard(text, emoji) {
    const parts = String(text || '').split('\n').map(s => s.trim()).filter(Boolean);
    let html = '', total = parts.join(' ').length;
    if (emoji && !parts.some(p => EMO_RX.test(p))) html += `<div class="em">${esc(emoji)}</div>`;
    parts.forEach((p, i) => {
      if (EMO_RX.test(p) && p.length <= 40) html += `<div class="em">${esc(p)}</div>`;
      else html += `<div class="tx${parts.length > 1 && p.length <= 16 && i <= 1 ? ' main' : ''}">${esc(p)}</div>`;
    });
    if (!html) html = `<div class="em">${emoji || '🙂'}</div>`;
    boardEl.className = total > 150 ? 'xs' : total > 80 ? 'sm' : '';
    boardEl.innerHTML = html;
  }
  function esc(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
  function setCaption(t, keep) { clearTimeout(capT); capEl.textContent = t || ''; capEl.classList.toggle('on', !!t); if (t && !keep) capT = setTimeout(() => capEl.classList.remove('on'), 9000); }
  function setHeard(t) { heardEl.textContent = t ? '🗣️ ' + t : ''; heardEl.classList.toggle('on', !!t); }
  function showIdle() {
    showBoard('👂\nGọi tên bạn robot nhé!\nAlex ơi · Sarah ơi · Linda ơi');
    $('#bench').classList.remove('off'); setCaption('');
  }
  function updateNet() {
    const el = $('#net'), m = AI.mode(), online = navigator.onLine !== false;
    el.textContent = !cfg.ai || m === 'none' ? '📴 Cơ bản' : !online ? '📴 Mất mạng' : m === 'proxy' ? '☁️ Gemini' : '🔑 Gemini';
    el.className = 'pill ' + (cfg.ai && m !== 'none' && online ? 'on' : 'off');
  }
  function micIsOn() { return AI.mode() !== 'none' && cfg.ai ? Voice.micOn() : !!(Speech.mic && Speech.mic.want); }
  function refreshOrb() {
    let cls = 'off', txt = '';
    if (!started) { cls = 'off'; txt = 'Đang chuẩn bị micro…'; }
    else if (!micIsOn()) { cls = 'off'; txt = 'Micro đang tắt – chạm vào nút xanh để bật, hoặc bấm ⌨️ để gõ'; }
    else if (busy) { cls = 'speak'; txt = (NAMES[charKey] || 'Robot') + ' đang nói…'; }
    else if (thinking) { cls = 'think'; txt = 'Mình đang suy nghĩ…'; }
    else if (hearing) { cls = 'hear'; txt = 'Mình đang nghe…'; }
    else { cls = 'listen'; txt = charKey ? 'Bạn cứ nói, mình đang nghe 👂' : 'Hãy gọi: Alex ơi · Sarah ơi · Linda ơi'; }
    orb.className = cls; $('#orbTxt').textContent = txt;
  }
  function addStars(n) {
    cfg.stars += n; save(); $('#starN').textContent = cfg.stars;
    const p = $('#stars'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
  }
  function buildQuick() {
    const q = $('#quick'); q.innerHTML = '';
    if (!charKey) return;
    [['⏭ Tiếp tục', 'tiếp tục nhé'], ['💡 Gợi ý', 'cho mình gợi ý'], ['🔁 Nói lại', 'bạn nói lại nhé'], ['⏹ Dừng', 'dừng lại']].forEach(([label, cmd]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', () => onUser(cmd)); q.appendChild(b);
    });
  }

  /* ---------- robot ---------- */
  function mountRobot(key) {
    if (robot) robot.destroy();
    robot = Robot.create(robotEl, key);
    wrap.classList.remove('gone', 'out'); wrap.style.setProperty('--sc', robot.scale);
    void wrap.offsetWidth; wrap.classList.add('in');
    charKey = key; Brain.setChar(key); AI.resetHistory();
    document.querySelectorAll('#chars button').forEach(b => b.classList.toggle('on', b.dataset.k === key));
    document.title = NAMES[key] + ' – Lớp học Robot';
    buildQuick();
  }
  function stopAll() {
    runId++; Voice.stopPlayback(); Speech.cancel(); Speech.musicStop(); Voice.gate(false);
    busy = false; if (robot) { robot.setTalking(false); robot.setMouth(null); robot.setSinging(false); }
  }
  async function summon(key, thenText) {
    stopAll(); const my = runId;
    if (robot && charKey && charKey !== key) { wrap.classList.remove('in'); wrap.classList.add('out'); await sleep(330); if (my !== runId) return; }
    $('#bench').classList.add('off');
    mountRobot(key); try { Speech.sfx('pop'); } catch (e) { /* âm thanh chưa mở */ }
    const c = D.chars[key], first = !cfg.intro[key]; cfg.intro[key] = 1; save();
    lastAct = Date.now(); nudged = false; setHeard('');
    await play({ legacy: true, lines: [{ t: first ? c.intro : rnd(c.hello), e: 'excited', a: 'wave', b: `${NAMES[key]}\n${c.tag}`, em: '👋' }] }, my);
    if (thenText && my === runId) await (aiOn() ? ask(thenText) : legacyUser(thenText));
  }
  async function leave(lineText) {
    if (!charKey) return;
    stopAll(); const my = runId;
    await play({ legacy: true, lines: [{ t: lineText || rnd(D.byes), e: 'happy', a: 'wave', b: '👋 Tạm biệt!' }] }, my);
    if (my !== runId) return;
    wrap.classList.remove('in'); wrap.classList.add('out'); await sleep(360); if (my !== runId) return;
    wrap.classList.add('gone'); if (robot) { robot.destroy(); robot = null; }
    charKey = null; AI.resetHistory(); Brain.clearQuiz(); Brain.state.mode = null;
    document.querySelectorAll('#chars button').forEach(b => b.classList.remove('on')); document.title = 'Lớp học Robot – Alex, Sarah, Linda';
    buildQuick(); showIdle(); setHeard(''); refreshOrb();
  }

  /* ---------- nói ---------- */
  function cleanText(t) { return String(t || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ').replace(/[*_#`>~|]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function chunk(t, max) {
    const parts = t.match(/[^.!?…;]+[.!?…;]*/g) || [t]; const out = []; let cur = '';
    for (const p of parts) { if ((cur + p).length > max && cur) { out.push(cur.trim()); cur = p; } else cur += p; }
    if (cur.trim()) out.push(cur.trim()); return out;
  }
  function expand(lines) {
    const out = [];
    lines.forEach(ln => {
      const t = cleanText(ln.t); if (!t) return;
      chunk(t, ln.lang && ln.lang !== 'vi-VN' ? 400 : 120).forEach((c, i) => out.push(Object.assign({}, ln, { t: c, b: i ? undefined : ln.b, em: i ? undefined : ln.em, sfx: i ? undefined : ln.sfx, music: i ? undefined : ln.music, first: i === 0 })));
    });
    return out;
  }
  const ttsOpts = ln => ({ voice: cfg.voices[charKey] || DEF_VOICES[charKey], style: AI.styleFor(ln.e, ln.song || ln.s) });
  async function speakLine(ln, my) {
    const c = D.chars[charKey], text = cleanText(ln.t); if (!text) return;
    let ok = false;
    if (aiOn() && !(ln.lang && ln.lang !== 'vi-VN' && AI.mode() === 'none')) {
      const buf = await Voice.getAudio(text, ttsOpts(ln));
      if (my !== runId) return;
      if (buf) { ok = true; await Voice.playBuffer(buf, PLAYRATE[charKey], v => robot && robot.setMouth(v)); }
    }
    if (my !== runId) return;
    if (!ok) {
      robot && robot.setMouth(null);
      await Speech.speak(text, { lang: ln.lang || 'vi-VN', pitch: c.pitch + (ln.pitchAdd || 0), rate: (ln.rate || 1) * c.rate });
    }
  }
  async function play(plan, myRun) {
    if (!plan || !plan.lines || !robot) return;
    const my = myRun || (stopAll(), runId); if (my !== runId) return;
    const lines = expand(plan.lines); if (!lines.length) return;
    busy = true; Voice.gate(true); if (AI.mode() === 'none' || !cfg.ai) { Speech.micPause(); } robot.setListening(false); refreshOrb();
    if (plan.stars) addStars(plan.stars);
    const useAI = aiOn();
    const pf = i => { if (useAI && lines[i]) Voice.getAudio(lines[i].t, ttsOpts(lines[i])); };
    pf(0); pf(1);
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i]; if (my !== runId) return;
      pf(i + 2);
      robot.setEmotion(ln.e || 'happy'); robot.setAction(ln.a || 'idle');
      if (plan.legacy || ln.b || ln.em) { if (ln.first !== false || plan.legacy) showBoard(ln.b || (plan.legacy ? ln.t : ''), ln.em); }
      setCaption(ln.t, true);
      if (ln.sfx) try { Speech.sfx(ln.sfx); } catch (e) { /* bỏ qua */ }
      if (ln.music === 'stop') { Speech.musicStop(); robot.setSinging(false); } else if (ln.music) { try { Speech.musicStart(ln.music); } catch (e) { /* bỏ qua */ } robot.setSinging(true); }
      robot.setTalking(true);
      await speakLine(ln, my); if (my !== runId) return;
      robot.setTalking(false); robot.setMouth(null);
      await sleep(ln.song || ln.s ? 60 : 140);
    }
    if (my !== runId) return;
    Speech.musicStop(); robot.setSinging(false); robot.setTalking(false); robot.setMouth(null); robot.setAction('idle');
    robot.setEmotion(Brain.state.quiz ? 'thinking' : 'happy');
    busy = false; Voice.gate(false); lastAct = Date.now(); nudged = false;
    clearTimeout(capT); capT = setTimeout(() => capEl.classList.remove('on'), 4000);
    if (AI.mode() === 'none' || !cfg.ai) { Speech.micResume(); }
    robot.setListening(micIsOn()); buildQuick(); refreshOrb();
    if (plan.after) plan.after();
  }

  /* ---------- hiểu và trả lời ---------- */
  function toPlan(r) {
    const lines = r.L.map((l, i) => ({ t: l.t, e: l.e, a: l.s && l.a === 'idle' ? 'sing' : l.a, song: l.s, b: i === 0 ? r.b : undefined, em: i === 0 ? r.em : undefined }));
    return { lines, stars: r.st ? 1 : 0, after: r.bye ? () => leave() : null };
  }
  function explainError(e) {
    const now = Date.now();
    if (e && e.status === 429) { aiBackoffUntil = Math.max(aiBackoffUntil, AI.st.cool.chat); toast('Đã dùng hết lượt miễn phí tạm thời của Google. Mình nghỉ một chút nhé.', 5000); }
    else if (e && (e.status === 401 || e.status === 403)) { toast('Khóa API không hợp lệ hoặc chưa được phép dùng. Kiểm tra lại trong Cài đặt.', 6000); aiBackoffUntil = now + 60000; }
    else if (!navigator.onLine) toast('Đang mất mạng, mình dùng chế độ cơ bản nhé.', 4000);
    else toast('Mạng hơi yếu, mình chưa nghe được. Bạn nói lại nhé!', 3500);
    updateNet();
    if (charKey && now - lastErrSpeak > 25000) {
      lastErrSpeak = now;
      play({ legacy: false, lines: [{ t: e && e.status === 429 ? 'Mình mệt xíu rồi, bạn đợi mình một lát nhé!' : 'Mình chưa nghe rõ, bạn nói lại giúp mình nhé!', e: 'sad', a: 'idle' }] });
    }
  }
  function applyResult(r, wasWake) {
    if (!r || !r.ok) return;
    if (r.h) setHeard(r.h);
    lastAct = Date.now(); nudged = false;
    if (r.call && r.call !== charKey) { summon(r.call, r.req && r.req.length >= 3 ? r.req : null); return; }
    if (!charKey) { if (Date.now() - lastHint > 8000 && r.h) { lastHint = Date.now(); toast('Hãy gọi tên bạn robot trước nhé: “Alex ơi”, “Sarah ơi” hoặc “Linda ơi”', 3800); } return; }
    if (r.mem) { cfg.memory = r.mem; save(); }
    if (!r.L.length) { if (r.bye) leave(); return; }
    play(toPlan(r));
  }
  async function askAI(payload) {
    thinking = true; refreshOrb(); if (robot && charKey) { robot.setEmotion('thinking'); robot.setAction('think'); }
    const my = runId;
    try {
      const r = await AI.converse(Object.assign({ char: charKey, memory: cfg.memory, wake: !charKey }, payload));
      if (my !== runId && my + 1 !== runId) { /* có việc khác chen vào */ }
      applyResult(r, !charKey);
    } catch (e) { console.warn('AI lỗi', e); if (charKey) { robot && robot.setAction('idle'); } explainError(e); }
    finally { thinking = false; refreshOrb(); }
  }
  async function ask(text) { return askAI({ text }); }

  function onUtter(u) {
    if (!started || busy || thinking || u.ms < 450) return;
    if (!charKey) { // chưa có robot: giới hạn số lần hỏi Google khi lớp ồn
      const now = Date.now(); wakeLog = wakeLog.filter(t => now - t < 60000);
      if (u.voicedMs < 420 || wakeLog.length >= 14 || (wakeLog.length && now - wakeLog[wakeLog.length - 1] < 1800)) return;
      wakeLog.push(now);
    }
    askAI({ audio: AI.bytesToB64(new Uint8Array(u.wav)) });
  }

  /* chế độ cơ bản (không có AI): bộ não offline + giọng trình duyệt */
  async function legacyUser(text) {
    const n = Brain.norm(text), ch = Brain.detectChar(n);
    if (ch) {
      const rest = Brain.stripName(n), meaningful = rest.length > 2 && !/^(a|oi|nao|day|dau|ne|oi oi|ban|o day|xin chao|chao|hello|hi)$/.test(rest);
      if (ch !== charKey) { summon(ch, meaningful ? rest : null); return; }
      if (!meaningful) { stopAll(); play({ legacy: true, lines: [{ t: rnd(['Dạ, mình đây ạ!', 'Dạ, bạn gọi mình ạ?', 'Mình nghe nè!']), e: 'happy', a: 'wave', b: '👋 Dạ?' }] }); return; }
      text = rest;
    }
    if (!charKey) { toast('Hãy gọi tên bạn robot trước nhé: “Alex ơi”, “Sarah ơi” hoặc “Linda ơi”', 3800); return; }
    stopAll(); robot && (robot.setEmotion('thinking'), robot.setAction('think'));
    let plan = null; try { plan = await Brain.handle(text); } catch (e) { console.error(e); }
    if (plan) { plan.legacy = true; await play(plan); }
  }
  async function onUser(text) {
    text = String(text || '').trim(); if (!text || !started) return;
    setHeard(text); lastAct = Date.now();
    if (!aiOn()) return legacyUser(text);
    const n = Brain.norm(text), ch = Brain.detectChar(n);
    if (ch && ch !== charKey) { summon(ch, Brain.stripName(n).length > 2 ? text : null); return; }
    if (thinking) return;
    stopAll(); ask(text);
  }
  function runMode(id) {
    const say = { hat: 'Hát cho mình nghe đi', anh: 'Dạy mình tiếng Anh nhé', toan: 'Dạy mình học toán nhé', viet: 'Dạy mình tiếng Việt nhé', khoa: 'Dạy mình khoa học nhé',
      tin: 'Dạy mình tin học nhé', congnghe: 'Kể mình nghe về công nghệ nhé', dovui: 'Đố vui mình đi', ke: 'Kể chuyện cho mình nghe đi', nguoi: 'Dạy mình làm người tốt nhé' }[id];
    if (!charKey) { summon(cfg.lastChar || 'alex', say); return; }
    if (aiOn()) { stopAll(); setHeard(say); ask(say); }
    else { stopAll(); play(Object.assign(Brain.startMode(id), { legacy: true })); }
  }

  /* ---------- micro ---------- */
  async function openMic() {
    if (AI.mode() !== 'none' && cfg.ai) {
      try { await Voice.micStart(); return true; }
      catch (e) {
        console.warn('micro', e);
        document.body.classList.add('kb');
        toast(e && e.name === 'NotAllowedError' ? 'Chưa được phép dùng micro. Hãy cho phép micro cho trang này, hoặc bấm ⌨️ để gõ chữ.' : 'Không mở được micro. Bạn có thể gõ chữ bằng nút ⌨️.', 6000);
        return false;
      }
    }
    if (Speech.hasSTT) { Speech.micStart(); return true; }
    document.body.classList.add('kb'); toast('Trình duyệt này không nghe được giọng nói. Hãy dùng Chrome hoặc Edge, hoặc gõ chữ.', 6000); return false;
  }
  Speech.mic.onState = s => { if (!(AI.mode() !== 'none' && cfg.ai)) { hearing = false; refreshOrb(); } };
  Speech.mic.onInterim = t => setHeard(t);
  Speech.mic.onFinal = (t, alts) => {
    if (AI.mode() !== 'none' && cfg.ai) return;
    let best = t; if (alts && alts.length > 1) { const k = alts.find(a => Brain.detectChar(Brain.norm(a))); if (k) best = k; }
    onUser(best);
  };
  Speech.mic.onError = e => {
    if (e === 'denied') { document.body.classList.add('kb'); toast('Chưa được phép dùng micro. Hãy cho phép micro hoặc gõ chữ nhé.', 5000); }
    else if (e === 'network') toast('Chế độ cơ bản cần mạng để nghe giọng. Bạn có thể gõ chữ nhé!', 4500);
  };
  Voice.on({
    state: s => { hearing = s === 'hearing'; refreshOrb(); },
    level: v => orb.style.setProperty('--lv', v.toFixed(2)),
    utter: onUtter
  });

  /* ---------- khởi động ---------- */
  function showSplash(msg) { if (msg) $('#startSub').textContent = msg; $('#start').classList.remove('hidden'); }
  let beginP = null;
  function begin(gesture) {
    if (started) return Promise.resolve();
    if (!beginP) beginP = beginOnce(gesture).finally(() => { beginP = null; });
    else if (gesture) beginP = beginP.then(() => (started ? null : beginOnce(true))).finally(() => { beginP = null; });
    return beginP;
  }
  async function beginOnce(gesture) {
    if (started) return;
    if (gesture) { await Voice.unlock(); try { Speech.ensureAC(); } catch (e) { /* */ } try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { /* */ } }
    const micOk = await openMic();
    if (!micOk && !gesture) { showSplash('Chạm vào màn hình để bật micro và loa.'); return; }
    if (!Voice.isRunning() && AI.mode() !== 'none' && cfg.ai && micOk && !gesture) { showSplash('Chạm vào màn hình một lần để mở loa. Sau đó chỉ cần gọi tên robot.'); return; }
    started = true; $('#start').classList.add('hidden'); refreshOrb(); showIdle();
  }
  function bindFirstTap() {
    const h = e => { if (started) { window.removeEventListener('pointerdown', h, true); window.removeEventListener('keydown', h, true); return; } if (e.target.closest && e.target.closest('#settings,#btnSet,#btnKb')) return; begin(true); };
    window.addEventListener('pointerdown', h, true); window.addEventListener('keydown', h, true);
  }

  function fillSettings() {
    const opts = AI.VOICES.map(v => `<option value="${v}">${v}</option>`).join('');
    ['alex', 'sarah', 'linda'].forEach(k => { const s = $('#v' + NAMES[k]); s.innerHTML = opts; s.value = cfg.voices[k]; });
    $('#sAI').checked = cfg.ai; $('#sKey').value = cfg.key; $('#sChat').value = cfg.chatModel; $('#sTts').value = cfg.ttsModel;
    $('#sSens').value = cfg.sens; $('#sSensV').textContent = Number(cfg.sens).toFixed(1); $('#sSleep').checked = cfg.sleep;
    const m = AI.mode();
    $('#aiStatus').textContent = (!cfg.ai ? '📴 AI đang tắt: chế độ cơ bản (giọng của trình duyệt, bài học có sẵn).' : m === 'proxy' ? '☁️ Đang dùng Google Gemini qua máy chủ của bạn (khóa được giấu an toàn).' : m === 'key' ? '🔑 Đang dùng Google Gemini bằng khóa cá nhân.' : '📴 Chưa có khóa API: chế độ cơ bản. Dán khóa Google API bên dưới hoặc cài khóa trên Netlify.') + (AI.st.lastError ? '  ⚠️ ' + AI.st.lastError : '');
  }
  async function reDetect() { await AI.detect(cfg); updateNet(); fillSettings(); }
  function bindSettings() {
    $('#btnSet').addEventListener('click', () => { fillSettings(); $('#settings').classList.remove('hidden'); });
    $('#btnClose').addEventListener('click', () => $('#settings').classList.add('hidden'));
    $('#settings').addEventListener('click', e => { if (e.target.id === 'settings') $('#settings').classList.add('hidden'); });
    $('#btnKb').addEventListener('click', () => document.body.classList.toggle('kb'));
    const bind = (id, k, kind, after) => $(id).addEventListener('change', e => { cfg[k] = kind === 'bool' ? e.target.checked : kind === 'num' ? parseFloat(e.target.value) : e.target.value.trim(); save(); after && after(); });
    bind('#sAI', 'ai', 'bool', reDetect); bind('#sKey', 'key', null, reDetect); bind('#sChat', 'chatModel', null, reDetect); bind('#sTts', 'ttsModel', null, reDetect); bind('#sSleep', 'sleep', 'bool');
    $('#sSens').addEventListener('input', e => { cfg.sens = parseFloat(e.target.value); Voice.V.sens = cfg.sens; $('#sSensV').textContent = cfg.sens.toFixed(1); save(); });
    ['alex', 'sarah', 'linda'].forEach(k => $('#v' + NAMES[k]).addEventListener('change', e => { cfg.voices[k] = e.target.value; save(); }));
    document.querySelectorAll('.vrow button').forEach(b => b.addEventListener('click', async () => {
      const k = b.dataset.t; await Voice.unlock(); Voice.stopPlayback(); b.disabled = true;
      try {
        const txt = { alex: 'Xin chào, mình là Alex. Hôm nay mình cùng học nhé!', sarah: 'Xin chào, mình là Sarah. Mình thích hát và kể chuyện lắm!', linda: 'Chào bạn ơi, mình là Linda. Mình chơi cùng nhau nha!' }[k];
        const buf = await Voice.getAudio(txt, { voice: cfg.voices[k], style: AI.styleFor('happy') });
        if (buf) await Voice.playBuffer(buf, PLAYRATE[k]); else toast(AI.st.lastError || 'Chưa có giọng Gemini. Hãy kiểm tra khóa API.', 4500);
      } finally { b.disabled = false; fillSettings(); }
    }));
    $('#btnInstall').addEventListener('click', async () => { if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('#btnInstall').classList.add('hidden'); } });
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('#btnInstall').classList.remove('hidden'); });
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    $('#iosHint').textContent = ios ? 'iPhone/iPad: bấm Chia sẻ trong Safari rồi chọn “Thêm vào Màn hình chính”.' : 'Cài app: menu của Chrome/Edge → “Cài đặt ứng dụng”.';
    window.addEventListener('online', () => { aiBackoffUntil = 0; reDetect(); }); window.addEventListener('offline', updateNet);
  }
  function bindParallax() {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect(); if (!r.width) return;
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), ny = (e.clientY - (r.top + r.height * .3)) / (window.innerHeight / 2);
      tx = Math.max(-1, Math.min(1, nx)); ty = Math.max(-1, Math.min(1, ny)); robot && robot.look(nx, ny);
    }, { passive: true });
    window.addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 50) / 40)); }, { passive: true });
    (function loop() { cx += (tx - cx) * .08; cy += (ty - cy) * .08; wrap.style.setProperty('--ry', (cx * 11).toFixed(2) + 'deg'); wrap.style.setProperty('--rx', (-cy * 5).toFixed(2) + 'deg'); requestAnimationFrame(loop); })();
  }
  function build() {
    const pick = $('#pick'), chars = $('#chars'), modes = $('#modes'), bench = $('#bench');
    ['alex', 'sarah', 'linda'].forEach(k => {
      const c = D.chars[k];
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = Robot.thumb(k) + `<b>${c.name}</b><small>${c.gender} · ${c.age} tuổi</small>`;
      b.addEventListener('click', async e => { e.stopPropagation(); cfg.lastChar = k; await begin(true); if (started) summon(k); }); pick.appendChild(b);
      const t = document.createElement('button'); t.type = 'button'; t.dataset.k = k; t.textContent = c.name; t.addEventListener('click', () => { if (started && k !== charKey) { cfg.lastChar = k; summon(k); } }); chars.appendChild(t);
      const s = document.createElement('div'); s.className = 'seat'; s.innerHTML = Robot.thumb(k).replace(/id="t-/g, 'id="b-').replace(/url\(#t-/g, 'url(#b-').replace(/(href|clip-path)="?#t-/g, '$1="#b-');
      s.addEventListener('click', () => { if (started) summon(k); }); bench.appendChild(s);
    });
    D.modes.forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = m.id; b.setAttribute('role', 'listitem'); b.innerHTML = `<span>${m.icon}</span>${m.label}`; b.addEventListener('click', () => runMode(m.id)); modes.appendChild(b); });
    $('#starN').textContent = cfg.stars;
  }

  $('#form').addEventListener('submit', e => { e.preventDefault(); const v = $('#txt').value; $('#txt').value = ''; onUser(v); });
  $('#mic').addEventListener('click', async () => { if (micIsOn()) { if (AI.mode() !== 'none' && cfg.ai) Voice.micStop(); else Speech.micStop(); refreshOrb(); } else { await begin(true); await openMic(); refreshOrb(); } });
  orb.addEventListener('click', async () => { if (!micIsOn()) { await Voice.unlock(); await openMic(); refreshOrb(); } });
  $('#btnGo').addEventListener('click', () => begin(true));
  wrap.addEventListener('click', () => { if (busy) { stopAll(); robot && robot.setEmotion('happy'); refreshOrb(); } });
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { stopAll(); if (AI.mode() !== 'none') Voice.micStop(); else Speech.micStop(); refreshOrb(); }
    else if (started) { if (AI.mode() !== 'none' && cfg.ai) { try { await Voice.unlock(); await Voice.micStart(); } catch (e) { /* chờ người dùng chạm */ } } else if (Speech.hasSTT) Speech.micStart(); refreshOrb(); }
  });
  setInterval(() => {
    if (!started || !charKey || busy || thinking || !cfg.sleep) return;
    const idle = Date.now() - lastAct;
    if (idle > 150000) leave();
    else if (idle > 55000 && !nudged) { nudged = true; play({ legacy: false, lines: [{ t: rnd(D.nudges), e: 'happy', a: 'wave' }] }); }
  }, 5000);

  async function boot() {
    Voice.V.sens = cfg.sens;
    build(); bindSettings(); bindParallax(); showIdle(); refreshOrb(); bindFirstTap();
    await AI.detect(cfg); updateNet();
    if (!Speech.hasSTT && AI.mode() === 'none') document.body.classList.add('kb');
    begin(false);
  }
  boot();
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});

  window.__app = { onUser, summon, begin, leave, stopAll, state: () => ({ charKey, started, busy, thinking, mode: AI.mode(), stars: cfg.stars, caption: capEl.textContent, orb: orb.className, mic: micIsOn(), audio: Voice.isRunning() }), get robot() { return robot; }, cfg };
})();
