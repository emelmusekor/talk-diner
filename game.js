(function () {
  'use strict';
  window.addEventListener('error', function (e) { document.title = 'ERR ' + e.message + ' @' + e.lineno; });
  const I = window.TD_ITEMS, A = window.TD_ART;
  const $ = function (s) { return document.querySelector(s); };
  const qs = new URLSearchParams(location.search);
  const AUTO = qs.has('auto');
  const KEY = 'talk-diner:v1';

  /* ---------- 저장 ---------- */
  function def() { return { grade: 4, unit: 1, coins: 0, own: {}, menu: { toast: 1 }, prog: { 4: {}, 6: {} }, done: { 4: {}, 6: {} }, snd: true, voi: true }; }
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY)); return Object.assign(def(), o || {}); } catch (e) { return def(); } }
  let DECOR_ALL = false;
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  if (qs.has('dev')) { S.coins = Math.max(S.coins, 5000); }
  if (qs.get('dev') === 'all') { DECOR_ALL = true; }
  if (qs.get('g')) S.grade = qs.get('g') === '6' ? 6 : 4;
  if (qs.get('u')) S.unit = Math.max(1, Math.min(12, parseInt(qs.get('u'), 10) || 1));

  if (DECOR_ALL) { ['plant','flowers','curtain','checker','frames','clock','banner','lamps','tank','jar','neon','bell'].forEach(function (k) { S.own[k] = 1; }); ['soup','burger','pasta','pizza','salad','cake','icecream'].forEach(function (k) { S.menu[k] = 1; }); }
  const PC = {};
  function pool(g) { return PC[g] || (PC[g] = I.build(g)); }

  /* ---------- 상점 자료 ---------- */
  const DECOR = [
    { id: 'plant', n: '화분', c: 60 }, { id: 'flowers', n: '꽃병', c: 80 }, { id: 'curtain', n: '커튼', c: 100 },
    { id: 'checker', n: '체크 식탁보', c: 120 }, { id: 'frames', n: '그림 액자', c: 140 },
    { id: 'clock', n: '벽시계', c: 150, p: '손님이 더 오래 기다려요' }, { id: 'banner', n: '삼각 깃발', c: 160 },
    { id: 'lamps', n: '꼬마 전등', c: 180 }, { id: 'tank', n: '어항', c: 200 },
    { id: 'jar', n: '사탕 단지', c: 220, p: '손님이 더 오래 기다려요' },
    { id: 'neon', n: '반짝 별 간판', c: 250, p: '코인이 더 늘어요' },
    { id: 'bell', n: '행운의 종', c: 400, p: '하트가 하나 더 생겨요' }
  ];
  const MENUS = [
    { id: 'toast', n: '토스트', c: 0 }, { id: 'soup', n: '수프', c: 60 }, { id: 'burger', n: '햄버거', c: 120 }, { id: 'pasta', n: '파스타', c: 200 },
    { id: 'pizza', n: '피자', c: 300 }, { id: 'salad', n: '샐러드', c: 420 }, { id: 'cake', n: '케이크', c: 560 }, { id: 'icecream', n: '아이스크림', c: 720 }
  ];

  /* ---------- 판 정의 ---------- */
  const SH = [null,
    { name: '듣고 답하기', sub: '손님 질문 → 알맞은 대답', modes: ['A'], N: 10, int: [7, 5], pm: 1, grp: 1 },
    { name: '답 보고 질문', sub: '손님 대답 → 알맞은 질문', modes: ['B'], N: 10, int: [7, 5], pm: 1, grp: 1 },
    { name: '뜻 보고 영어', sub: '우리말 → 알맞은 영어', modes: ['C'], N: 12, int: [6.5, 4.5], pm: 0.95, grp: 1 },
    { name: '영업 러시', sub: '세 가지를 섞어 빠르게!', modes: ['A', 'B', 'C'], N: 14, int: [5.5, 3.6], pm: 0.85, grp: 2 },
    { name: '귀로만 영업', sub: '글자 없이 듣고 답해요', modes: ['A', 'B'], N: 14, int: [5.5, 3.8], pm: 0.88, hide: true, grp: 2 },
    { name: '단골 총출동', sub: '지난 날까지 다 섞어요', modes: ['A', 'B', 'C'], N: 18, int: [4.8, 3], pm: 0.78, grp: 2, prev: true }
  ];
  const MODE_LABEL = { A: '알맞은 대답을 골라요', B: '알맞은 질문을 골라요', C: '알맞은 영어를 골라요' };

  function stars(g, u) { const a = S.prog[g][u] || []; const r = []; for (let i = 0; i < 6; i++) r.push(a[i] || 0); return r; }
  function medal(g, u) { const a = stars(g, u), sum = a.reduce(function (x, y) { return x + y; }, 0); if (a.every(function (x) { return x >= 1; })) return sum >= 17 ? 3 : sum >= 12 ? 2 : 1; return 0; }
  const MEDAL = ['', '🥉', '🥈', '🥇'];
  function mastered(g, u) { const un = pool(g).units[u - 1]; let n = 0; un.keys.forEach(function (k) { if (S.done[g][k]) n++; }); return [n, un.keys.size]; }
  function perk() {
    return { pat: 1 + (S.own.clock ? 0.08 : 0) + (S.own.jar ? 0.08 : 0), coin: S.own.neon ? 1.15 : 1, hearts: S.own.bell ? 4 : 3, menuBonus: Object.keys(S.menu).length - 1 };
  }

  /* ---------- 소리 ---------- */
  let AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, v, delay, slide) {
    if (!S.snd) return; const a = ac(); if (!a) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(v || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  const SFX = {
    ding: function () { tone(880, 0.15, 'sine', 0.14); tone(1320, 0.25, 'sine', 0.12, 0.1); },
    coin: function () { tone(1200, 0.08, 'square', 0.05); tone(1800, 0.18, 'square', 0.05, 0.07); },
    bad: function () { tone(240, 0.3, 'sawtooth', 0.09, 0, 110); },
    door: function () { tone(660, 0.12, 'triangle', 0.09); tone(880, 0.18, 'triangle', 0.09, 0.1); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.12, i * 0.12); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.12, i * 0.18); }); },
    pick: function () { tone(520, 0.05, 'sine', 0.06); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) { } }
  let voice = null;
  function pickVoice() { try { const vs = speechSynthesis.getVoices(); voice = vs.find(function (v) { return /en[-_]US/i.test(v.lang); }) || vs.find(function (v) { return /^en/i.test(v.lang); }) || null; } catch (e) { } }
  if ('speechSynthesis' in window) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { } }
  function canSpeak() { return 'speechSynthesis' in window && !!voice; }
  function say(txt, force) {
    if ((!S.voi && !force) || !txt || !('speechSynthesis' in window)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = S.grade === 4 ? 0.8 : 0.9; speechSynthesis.speak(u); } catch (e) { }
  }
  function stopSay() { try { speechSynthesis.cancel(); } catch (e) { } }

  /* ---------- 화면 ---------- */
  let screen = 'home';
  function show(n) {
    screen = n;
    ['home', 'play', 'result', 'shop'].forEach(function (s) { $('#' + s).classList.toggle('hidden', s !== n); });
    if (n === 'home') renderHome();
    if (n === 'shop') renderShop();
  }
  function lab(btn, base, on) { btn.textContent = base + (on ? ' 켬' : ' 끔'); }
  function syncSwitches() {
    lab($('#hSnd'), '효과음', S.snd); lab($('#pSnd'), '효과음', S.snd); lab($('#hVoi'), '음성', S.voi); lab($('#pVoi'), '음성', S.voi);
  }
  function toggle(k) { S[k] = !S[k]; if (!S.voi) stopSay(); save(); syncSwitches(); if (S.snd) sfx('pick'); }
  ['#hSnd', '#pSnd'].forEach(function (s) { $(s).onclick = function () { toggle('snd'); }; });
  ['#hVoi', '#pVoi'].forEach(function (s) { $(s).onclick = function () { toggle('voi'); }; });

  /* ---------- 캔버스 맞추기 ---------- */
  function fit(cv, minW, minH, fixedK) {
    const cw = cv.clientWidth || 300, ch = cv.clientHeight || 200, dpr = Math.min(2, window.devicePixelRatio || 1);
    const key = cw + 'x' + ch + 'x' + dpr;
    if (cv._key !== key) { cv._key = key; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    const K = fixedK || Math.min(cw / minW, ch / minH);
    const c = cv.getContext('2d'); c.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
    return { c: c, K: K, W: cw / K, H: ch / K, cw: cw, ch: ch };
  }
  function unlocked() { const m = {}; MENUS.forEach(function (x) { if (S.menu[x.id]) m[x.id] = 1; }); return Object.keys(m); }

  /* ---------- 홈 ---------- */
  let homeT = 0;
  function drawIdle(cv, t, o) {
    const L = fit(cv, 430, 200, o.K), c = L.c, W = L.W, H = L.H, CT = H - (o.ct || 118);
    c.clearRect(0, 0, W, H);
    A.drawBack(c, W, H, t, S.own);
    const xs = [W / 2 - o.sp, W / 2, W / 2 + o.sp];
    [0, 1, 2].forEach(function (i) {
      const d = A.DESIGNS[(o.off + i * 3) % A.DESIGNS.length];
      c.save(); c.translate(xs[i], CT + o.dy); c.scale(o.cs, o.cs);
      A.drawChar(c, d, A.SHIRTS[(o.off + i * 2) % A.SHIRTS.length], o.mood || 'idle', t + i, i);
      c.restore();
    });
    const dishes = o.dish ? [{ id: unlocked()[0] }, { id: unlocked()[unlocked().length - 1] }, { id: unlocked()[Math.floor(unlocked().length / 2)] }] : [null, null, null];
    A.drawCounter(c, W, H, t, S.own, xs, dishes, 0);
  }
  function renderHome() {
    syncSwitches();
    $('#hCoins').textContent = S.coins;
    document.querySelectorAll('.seg button[data-g]').forEach(function (b) { b.classList.toggle('on', +b.dataset.g === S.grade); });
    const g = S.grade, box = $('#units'); box.innerHTML = '';
    pool(g).units.forEach(function (un) {
      const b = document.createElement('button'); b.className = 'tile' + (un.n === S.unit ? ' on' : '');
      const m = mastered(g, un.n), md = medal(g, un.n);
      b.innerHTML = '<span class="md">' + MEDAL[md] + '</span><span class="n">' + un.n + '일</span><span class="t">' + un.titleKo + '</span><span class="m">🌟 ' + m[0] + '/' + m[1] + '</span>';
      b.onclick = function () { S.unit = un.n; save(); sfx('pick'); renderHome(); };
      box.appendChild(b);
    });
    renderDay();
  }
  function starStr(n) { return '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>'; }
  function renderDay() {
    const g = S.grade, u = S.unit, un = pool(g).units[u - 1], st = stars(g, u), box = $('#dayp');
    try { const pa = S.prog[g][u] || []; CL.open({ grade: g, unit: u, done: pa.filter(function (x) { return x > 0; }).length, starSum: pa.reduce(function (x, y) { return x + y; }, 0), learned: mastered(g, u)[0], total: mastered(g, u)[1] }); } catch (e) { }
    let nextI = st.findIndex(function (x) { return x === 0; }); if (nextI < 0) nextI = 0;
    let h = '<h3>' + u + '일차 · ' + un.title + '</h3><div class="sub">' + un.titleKo + '</div>';
    h += '<div class="grp"><h4>첫 번째 시간 · 기본</h4><div class="shifts">';
    for (let s = 1; s <= 3; s++) h += sbtn(s, st[s - 1], nextI === s - 1);
    h += '</div></div><div class="grp two"><h4>두 번째 시간 · 도전</h4><div class="shifts">';
    for (let s = 4; s <= 6; s++) h += sbtn(s, st[s - 1], nextI === s - 1);
    h += '</div></div>';
    box.innerHTML = h;
    box.querySelectorAll('.sbtn').forEach(function (b) { b.onclick = function () { ac(); startShift(g, u, +b.dataset.s); }; });
  }
  function sbtn(s, n, next) {
    const d = SH[s];
    return '<button class="sbtn' + (next ? ' next' : '') + '" data-s="' + s + '"><span>' + s + '. ' + d.name + '<small>' + d.sub + '</small></span><span class="st">' + starStr(n) + '</span></button>';
  }
  document.querySelectorAll('.seg button[data-g]').forEach(function (b) { b.onclick = function () { S.grade = +b.dataset.g; save(); sfx('pick'); renderHome(); }; });
  $('#hShop').onclick = function () { ac(); sfx('pick'); show('shop'); };

  /* ---------- 판 ---------- */
  let G = null, cid = 0, L = null;
  const rnd = Math.random;
  function lerp(a, b, t) { return a + (b - a) * t; }

  function startShift(g, u, s) {
    stopSay();
    S.grade = g; S.unit = u; save();
    try { CL.begin(); } catch (e) { }
    const P = pool(g), d = SH[s], pk = perk();
    const units = d.prev ? Array.from({ length: u }, function (_, i) { return i + 1; }) : [u];
    const hide = !!d.hide && S.voi && canSpeak();
    G = {
      running: true, g: g, u: u, s: s, d: d, P: P, units: units, hide: hide, hearts: pk.hearts, maxH: pk.hearts, lost: 0, earned: 0, handled: 0, spawned: 0, total: d.N,
      custs: [], queue: [], seats: [null, null, null], t: 0, spawnT: 0.6, missed: new Map(), newKeys: 0, combo: 0, phase: 'main', sel: null, parts: [], decks: {},
      shake: 0, bell: 0, redoList: [], ending: 0, fail: false, missL: [], k: (s >= 4 || (g === 6 && u >= 5)) ? 4 : 3, pat: ((g === 4 ? 22 : 19) * d.pm * (1 - 0.012 * (u - 1))) * pk.patf, pk: pk, bot: 0, redoN: 0
    };
    G.pat = ((g === 4 ? 22 : 19) * d.pm * (1 - 0.012 * (u - 1))) * pk.pat;
    $('#hTitle').textContent = u + '일차 · ' + d.name;
    buildHearts(); hud();
    show('play'); $('#pause').classList.add('hidden');
    $('#toast').innerHTML = '';
    renderPanel(); layoutPlay();
    banner('영업 시작!'); sfx('door');
  }
  function buildHearts() {
    let h = '';
    for (let i = 0; i < G.maxH; i++) h += '<svg class="ht" id="ht' + i + '" viewBox="0 0 24 22"><path d="M12 21C5 15 1 11 1 6.5 1 3.5 3.5 1 6.5 1 8.7 1 10.8 2.3 12 4.4 13.2 2.3 15.3 1 17.5 1 20.5 1 23 3.5 23 6.5 23 11 19 15 12 21z" stroke="#5b3a29" stroke-width="2" fill="#ff5c7a"/></svg>';
    $('#hHearts').innerHTML = h;
  }
  function hud() {
    for (let i = 0; i < G.maxH; i++) { const e = $('#ht' + i); if (e) e.querySelector('path').setAttribute('fill', i < G.hearts ? '#ff5c7a' : '#e9d9c8'); }
    $('#hProg').textContent = G.phase === 'redo' ? '단골손님 다시' : '손님 ' + Math.min(G.handled, G.total) + '/' + G.total;
    $('#pCoins').textContent = S.coins;
  }
  function banner(t) { const b = $('#banner'); b.textContent = t; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
  function toast(t, cls) { const el = $('#toast'); el.innerHTML = '<div class="' + (cls || '') + '">' + t + '</div>'; clearTimeout(toast._t); toast._t = setTimeout(function () { el.innerHTML = ''; }, 2600); }

  /* 문제 뽑기 */
  function deck(mode) {
    const list = []; G.units.forEach(function (n) { G.P.units[n - 1][mode].forEach(function (it) { list.push(it); }); });
    const un = I.shuffle(list.filter(function (it) { return !S.done[G.g][it.keys[0]]; }), rnd), dn = I.shuffle(list.filter(function (it) { return S.done[G.g][it.keys[0]]; }), rnd);
    return un.concat(dn);
  }
  function nextItem() {
    let modes = G.d.modes.filter(function (m) { return G.units.some(function (n) { return G.P.units[n - 1][m].length; }); });
    const mode = modes[Math.floor(rnd() * modes.length)];
    let dk = G.decks[mode];
    if (!dk || !dk.length) dk = G.decks[mode] = deck(mode);
    let it = dk.shift();
    if (G.last && it.keys[0] === G.last && dk.length) { dk.push(it); it = dk.shift(); }
    G.last = it.keys[0];
    return it;
  }
  function spawn(item, redo) {
    const q = I.makeQ(G.P, item, G.k, rnd);
    const txt = q.mode === 'C' ? q.prompt + (q.emoji ? ' ' + q.emoji : '') : q.prompt;
    let pat = Math.max(10, G.pat + Math.min(6, txt.length * 0.07));
    if (redo) pat = 45;
    const c = { id: ++cid, q: q, txt: txt, design: A.DESIGNS[Math.floor(rnd() * A.DESIGNS.length)], shirt: A.SHIRTS[Math.floor(rnd() * A.SHIRTS.length)], x: (L ? L.W : 900) + 80, y: 0, s: 1, seat: -1, state: 'wait', hold: 0, out: false, outT: 0, pat: pat, patMax: pat, redo: !!redo, ph: rnd() * 6, dish: null, ty: 0 };
    c.y = L ? L.H : 400;
    G.custs.push(c);
    const fs = G.seats.indexOf(null);
    if (fs >= 0) { seat(c, fs); } else G.queue.push(c);
    return c;
  }
  function seat(c, i) {
    c.seat = i; G.seats[i] = c; sfx('door');
    if (!G.sel) setSel(c, true);
  }
  function active() { return G.seats.some(Boolean) || G.queue.length; }

  /* 선택·패널 */
  function setSel(c, speak) { G.sel = c; renderPanel(); if (c && speak) sayPrompt(c); }
  function sayPrompt(c) { if (c.q.mode !== 'C') say(c.q.say); }
  function autoSel() {
    let best = null;
    G.seats.forEach(function (c) { if (c && c.state === 'wait' && (!best || c.pat / c.patMax < best.pat / best.patMax)) best = c; });
    setSel(best, true);
  }
  function renderPanel() {
    const c = G && G.sel, op = $('#opts'); op.innerHTML = '';
    if (!c) { $('#prmt').textContent = '손님을 기다려요…'; $('#prmk').textContent = ''; $('#spk').style.visibility = 'hidden'; return; }
    const q = c.q;
    $('#spk').style.visibility = q.mode === 'C' ? 'hidden' : 'visible';
    if (q.mode === 'C') { $('#prmt').textContent = q.prompt + (q.emoji ? ' ' + q.emoji : ''); $('#prmk').textContent = MODE_LABEL.C; }
    else if (G.hide) { $('#prmt').textContent = '🔊 눌러서 다시 들어요'; $('#prmk').textContent = MODE_LABEL[q.mode]; }
    else { $('#prmt').textContent = q.prompt; $('#prmk').textContent = MODE_LABEL[q.mode] + (q.promptKo ? ' · ' + q.promptKo : ''); }
    q.opts.forEach(function (o, i) {
      const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = '<span class="k">' + (i + 1) + '</span>';
      b.appendChild(document.createTextNode(o.t));
      b.onclick = function () { answer(i, b); };
      op.appendChild(b);
    });
  }
  $('#spk').onclick = function () { ac(); if (G && G.sel) say(G.sel.q.say); };

  /* 답하기 */
  function answer(i, btn) {
    const c = G && G.sel; if (!c || c.state !== 'wait' || c.seat < 0 || G.ending) return;
    ac();
    const q = c.q;
    if (q.opts[i].ok) serve(c); else { if (btn) btn.classList.add('no'); wrong(c, 'wrong'); }
    fbShow(q, i);
  }
  function fbShow(q, i) {
    try {
      const op = $('#opts'); op.innerHTML = '';
      q.opts.forEach(function (o, k) {
        const b = document.createElement('button'); b.className = 'opt fb' + (o.ok ? ' yes' : (k === i ? ' no' : ''));
        b.innerHTML = '<span class="k">' + (k + 1) + '</span>'; b.appendChild(document.createTextNode(o.t)); op.appendChild(b);
      });
      $('#prmt').textContent = q.prompt + (q.mode === 'C' && q.emoji ? ' ' + q.emoji : ''); $('#prmk').textContent = '';
    } catch (e) { }
  }
  function markDone(c) {
    c.q.keys.forEach(function (k) { if (!S.done[G.g][k]) { S.done[G.g][k] = 1; G.newKeys++; } });
  }
  function serve(c) {
    c.state = 'happy'; c.hold = 0.95;
    const fr = c.pat / c.patMax;
    G.combo++;
    let coins = 10 + G.pk.menuBonus + Math.round(5 * fr) + Math.min(5, Math.max(0, G.combo - 2));
    coins = Math.round(coins * G.pk.coin);
    if (c.redo) coins = Math.round(coins * 0.6);
    S.coins += coins; G.earned += coins;
    const mn = unlocked(); c.dish = { id: mn[Math.floor(rnd() * mn.length)] };
    markDone(c);
    if (!c.redo) G.handled++;
    if (S.own.bell) G.bell = 0.6;
    particles(c, '+' + coins, '#b8860b'); for (let i = 0; i < 6; i++) pHeart(c);
    sfx('ding'); setTimeout(function () { sfx('coin'); }, 120);
    if (G.combo >= 3) { c.combo = G.combo; particles(c, '콤보 ' + G.combo, '#e8590c', 26); }
    say(c.q.answerEn);
    if (c.redo) toast('다시 맞혔어요! 멋져요! 🌟', 'good');
    G.sel = null; hud(); autoSelLater();
  }
  function autoSelLater(ms) { renderPanel(); setTimeout(function () { if (G && !G.sel && !G.ending) autoSel(); }, ms || 350); }
  function wrong(c, why) {
    c.state = 'angry'; c.hold = 0.8; G.combo = 0;
    if (!c.redo) {
      G.hearts--; G.lost++; G.handled++; G.missed.set(c.q.keys[0], c.q.item); G.missL.push({ en: c.q.answerEn, ko: c.q.answerKo });
      G.shake = 0.35; const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
    }
    sfx('bad');
    toast((why === 'late' ? '늦었어요! ' : '아쉬워요! ') + '정답: <b>' + esc(c.q.answerEn) + '</b>' + (c.q.answerKo && c.q.mode !== 'C' ? ' <small>(' + esc(c.q.answerKo) + ')</small>' : (c.q.mode === 'C' ? ' <small>(' + esc(c.q.answerKo) + ')</small>' : '')), 'miss');
    setTimeout(function () { say(c.q.answerEn); }, 250);
    for (let i = 0; i < 5; i++) pSteam(c);
    if (G.sel === c) { G.sel = null; renderPanel(); }
    hud();
    if (G.hearts <= 0 && !G.ending) { G.fail = true; G.ending = 1.6; }
    else autoSelLater(why === 'wrong' ? 900 : 350);
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }); }

  /* 입자 */
  function particles(c, txt, col, dy) { G.parts.push({ type: 'text', x: c.x, y: c.y - 190 * c.s - (dy || 0), vy: -40, life: 1.3, max: 1.3, txt: txt, col: col }); }
  function pHeart(c) { G.parts.push({ type: 'heart', x: c.x + (rnd() - 0.5) * 60, y: c.y - 150 * c.s, vx: (rnd() - 0.5) * 60, vy: -60 - rnd() * 60, life: 1.1, max: 1.1 }); }
  function pSteam(c) { G.parts.push({ type: 'steam', x: c.x + (rnd() - 0.5) * 70, y: c.y - 150 * c.s, vx: (rnd() - 0.5) * 50, vy: -40 - rnd() * 40, life: 0.9, max: 0.9 }); }

  /* 갱신 */
  function update(dt) {
    G.t += dt; if (G.bell > 0) G.bell -= dt; if (G.shake > 0) G.shake -= dt;
    if (G.ending) { G.ending -= dt; if (G.ending <= 0) finish(); }
    else if (G.phase === 'main') {
      if (G.spawned < G.total) {
        G.spawnT -= dt;
        if (!active() && G.spawnT > 0.8) G.spawnT = 0.8;
        if (G.spawnT <= 0 && G.queue.length < 4) {
          G.spawned++; spawn(nextItem(), false);
          const f = G.spawned / G.total; G.spawnT = lerp(G.d.int[0], G.d.int[1], f) * (0.85 + rnd() * 0.3);
        }
      } else if (!active()) startRedo();
    } else if (G.phase === 'redo') {
      G.spawnT -= dt;
      const seated = G.seats.filter(Boolean).length + G.queue.length;
      if (G.redoList.length && G.spawnT <= 0 && seated < 3) { spawn(G.redoList.shift(), true); G.spawnT = 1.1; }
      else if (!G.redoList.length && !active()) { finish(); return; }
    }
    // 자리 채우기
    for (let i = 0; i < 3; i++) if (!G.seats[i] && G.queue.length) seat(G.queue.shift(), i);
    // 손님
    for (let k = G.custs.length - 1; k >= 0; k--) {
      const c = G.custs[k];
      if (c.state === 'wait') {
        c.pat -= dt * (c.seat >= 0 ? 1 : 0.55);
        if (c.pat <= 0 && !G.ending) {
          if (c.seat < 0) { const qi = G.queue.indexOf(c); if (qi >= 0) G.queue.splice(qi, 1); c.state = 'angry'; c.hold = 0.01; wrongQueue(c); } else { if (G.sel !== c && !c.redo) { /* 선택 안 된 손님도 같음 */ } wrong(c, 'late'); }
        }
      } else if (!c.out) {
        c.hold -= dt;
        if (c.hold <= 0) { c.out = true; c.outT = 1.4; if (c.seat >= 0 && G.seats[c.seat] === c) G.seats[c.seat] = null; c.seat = -1; }
      } else { c.outT -= dt; if (c.outT <= 0) G.custs.splice(k, 1); }
    }
    G.parts = G.parts.filter(function (p) { p.life -= dt; p.x += (p.vx || 0) * dt; p.y += p.vy * dt; return p.life > 0; });
    if (AUTO && !qs.has('nobot')) bot(dt);
    hud2 += dt; if (hud2 > 0.25) { hud2 = 0; hud(); }
  }
  let hud2 = 0;
  function wrongQueue(c) {
    // 줄 서다 지친 손님
    c.out = true; c.outT = 1.2; c.state = 'angry';
    if (!c.redo) { G.hearts--; G.lost++; G.handled++; G.combo = 0; G.missed.set(c.q.keys[0], c.q.item); G.missL.push({ en: c.q.answerEn, ko: c.q.answerKo }); G.shake = 0.35; const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); sfx('bad'); toast('손님이 기다리다 갔어요. 정답: <b>' + esc(c.q.answerEn) + '</b>', 'miss'); hud(); if (G.hearts <= 0 && !G.ending) { G.fail = true; G.ending = 1.6; } }
  }
  function startRedo() {
    if (G.fail || !G.missed.size) { finish(); return; }
    G.phase = 'redo'; G.redoList = Array.from(G.missed.values()); G.redoN = G.redoList.length; G.spawnT = 1.4;
    banner('단골손님이 다시 왔어요!'); hud();
  }
  function finish() {
    if (!G || G.finished) return; G.finished = true;
    const stars = G.fail ? 0 : (G.lost === 0 ? 3 : G.lost <= 1 ? 2 : 1);
    const old = medal(G.g, G.u);
    if (!S.prog[G.g][G.u]) S.prog[G.g][G.u] = [0, 0, 0, 0, 0, 0];
    S.prog[G.g][G.u][G.s - 1] = Math.max(S.prog[G.g][G.u][G.s - 1] || 0, stars);
    save();
    G.running = false;
    const nw = medal(G.g, G.u), m = mastered(G.g, G.u);
    if (stars) { try { const pa = S.prog[G.g][G.u]; CL.round({ grade: G.g, unit: G.u, round: G.s, stars: stars, done: pa.filter(function (x) { return x > 0; }).length, starSum: pa.reduce(function (x, y) { return x + y; }, 0), learned: m[0], total: m[1], redo: G.redoN }); } catch (e) { } }
    stopSay(); sfx(stars ? 'win' : 'lose');
    const r = $('#result');
    let h = '<h2>' + (stars ? (stars === 3 ? '대성공! 손님이 모두 기뻐해요' : '영업 끝! 수고했어요') : '문을 닫았어요. 다시 도전해요!') + '</h2>';
    h += '<div class="bigstar">' + [1, 2, 3].map(function (n) { return '<span class="' + (n <= stars ? 'on' : 'off') + '" style="animation-delay:' + (0.25 * n) + 's">★</span>'; }).join('') + '</div>';
    h += '<div class="rline">코인 +' + G.earned + ' · 새로 익힌 표현 🌟 +' + G.newKeys + '</div>';
    h += '<div class="rline">이 단원 익힌 표현 🌟 ' + m[0] + '/' + m[1] + '</div>';
    if (nw > old) h += '<div class="rline">새 메달 ' + MEDAL[nw] + '</div>';
    if (G.redoN && !G.fail) h += '<div class="rline">다시 맞힌 손님 칭찬해요! 짝짝짝</div>';
    const seenM = {}, ml = G.missL.filter(function (x) { if (!x.en || seenM[x.en]) return false; seenM[x.en] = 1; return true; }).slice(0, 3);
    if (ml.length) h += '<div class="rv"><small>다시 볼 말</small>' + ml.map(function (x, i) { return '<button class="rvb" data-i="' + i + '">🔊 ' + esc(x.en) + (x.ko ? '<i>' + esc(x.ko) + '</i>' : '') + '</button>'; }).join('') + '</div>';
    h += '<div class="rbtns">';
    h += '<button class="big" id="rAgain">다시 하기</button>';
    if (stars && G.s < 6) h += '<button class="big" id="rNext" style="background:#2bb3a3">다음 판</button>';
    h += '<button class="chip" id="rShop">식당 꾸미기</button><button class="chip" id="rHome">처음으로</button></div>';
    r.innerHTML = h;
    const g = G.g, u = G.u, s = G.s;
    r.querySelectorAll('.rvb').forEach(function (b) { b.onclick = function () { ac(); say(ml[+b.dataset.i].en, true); }; });
    $('#rAgain').onclick = function () { startShift(g, u, s); };
    if ($('#rNext')) $('#rNext').onclick = function () { startShift(g, u, s + 1); };
    $('#rShop').onclick = function () { show('shop'); };
    $('#rHome').onclick = function () { show('home'); };
    show('result');
    if (AUTO) { document.title = 'DONE s' + s + ' stars' + stars + ' lost' + G.lost; }
  }

  /* 자동 시험용 */
  function bot(dt) {
    G.bot -= dt; if (G.bot > 0) return; G.bot = 0.9 + rnd() * 0.8;
    const c = G.sel; if (!c || c.state !== 'wait') return;
    const ok = rnd() < parseFloat(qs.get('acc') || 0.9); const idx = c.q.opts.findIndex(function (o) { return o.ok === ok; });
    answer(idx < 0 ? 0 : idx, null);
  }

  /* ---------- 그리기 ---------- */
  function layoutPlay() { L = fit($('#cv'), 430, 420); }
  function targetOf(c) {
    const H = L.H, W = L.W, CT = H - 118, sw = W / 3, cs = Math.min(1.05, sw / 150, (CT - 30) / 230);
    if (c.out) return { x: c.state === 'happy' ? W + 160 : -160, y: c.seatY || CT + 30, s: c.seatS || cs };
    if (c.seat >= 0) return { x: (c.seat + 0.5) * sw, y: CT + 30, s: cs };
    const qi = G.queue.indexOf(c); return { x: W - 40 - qi * 46, y: H - 14, s: 0.4 };
  }
  function render(dt) {
    if (screen === 'home') { homeT += dt; drawIdle($('#hcv'), homeT, { K: 0.5, sp: 150, cs: 0.7, dy: 36, off: 1, mood: 'happy', dish: true, ct: 118 }); return; }
    if (screen === 'shop') { homeT += dt; drawIdle($('#scv'), homeT, { K: 0.68, sp: 140, cs: 1, dy: 30, off: 4, mood: 'idle', dish: true }); return; }
    if (screen !== 'play' || !G) return;
    layoutPlay();
    const c = L.c, W = L.W, H = L.H, CT = H - 118, sw = W / 3;
    c.save();
    if (G.shake > 0) c.translate((rnd() - 0.5) * 8, (rnd() - 0.5) * 6);
    c.clearRect(-10, -10, W + 20, H + 20);
    A.drawBack(c, W, H, G.t, S.own);
    const cs = Math.min(1.05, sw / 150, (CT - 30) / 230);
    // 이동
    G.custs.forEach(function (u) {
      const t = targetOf(u), sp = Math.min(1, dt * (u.out ? 3 : 7));
      if (!u.seatY) { u.seatY = null; }
      if (u.seat >= 0) { u.seatS = t.s; u.seatY = t.y; }
      u.x += (t.x - u.x) * sp; u.y += (t.y - u.y) * sp; u.s += (t.s - u.s) * sp;
    });
    // 손님 몸 (큰 → 작은)
    G.custs.forEach(function (u) {
      const fr = u.pat / u.patMax;
      const mood = u.state === 'happy' ? 'happy' : u.state === 'angry' ? 'angry' : fr < 0.35 ? 'worried' : 'idle';
      c.save(); c.translate(u.x, u.y); c.scale(u.s, u.s);
      if (u.state === 'angry') c.translate(Math.sin(G.t * 50) * 3, 0);
      A.drawChar(c, u.design, u.shirt, mood, G.t, u.ph);
      c.restore();
    });
    const dishes = [0, 1, 2].map(function (i) { const u = G.seats[i]; return u && u.state === 'happy' ? u.dish : null; });
    A.drawCounter(c, W, H, G.t, S.own, [0, 1, 2].map(function (i) { return (i + 0.5) * sw; }), dishes, G.bell);
    // 선택 표시
    if (G.sel && G.sel.seat >= 0) { c.beginPath(); c.ellipse((G.sel.seat + 0.5) * sw, CT + 8, 40 + Math.sin(G.t * 6) * 3, 9, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = '#ff7a59'; c.stroke(); }
    // 막대·말풍선
    G.custs.forEach(function (u) {
      if (u.out || u.state !== 'wait') return;
      const fr = u.pat / u.patMax, by = u.y - 188 * u.s;
      A.drawBar(c, u.x, by, u.seat >= 0 ? 72 * Math.max(0.7, u.s) : 36, fr);
      if (u.seat >= 0) {
        const txt = (G.hide && u.q.mode !== 'C') ? '♪ 🔊 ♪' : u.txt;
        A.drawBubble(c, txt, u.x, by - 5, Math.min(sw - 8, 220), by - 36, G.sel === u, W);
      }
    });
    // 입자
    G.parts.forEach(function (p) {
      const a = Math.max(0, Math.min(1, p.life / p.max * 1.5));
      c.globalAlpha = a;
      if (p.type === 'text') { c.font = '800 24px ' + A.FONT; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText(p.txt, p.x, p.y); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y); }
      else if (p.type === 'heart') { c.font = '22px ' + A.FONT; c.textAlign = 'center'; c.fillStyle = '#ff5c7a'; c.fillText('♥', p.x, p.y); }
      else { c.beginPath(); c.arc(p.x, p.y, 6 + (1 - a) * 8, 0, 7); c.fillStyle = 'rgba(255,90,90,.6)'; c.fill(); }
      c.globalAlpha = 1;
    });
    if (G.phase === 'main' && G.queue.length) { c.font = '800 13px ' + A.FONT; c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText('줄 ' + G.queue.length + '명', W - 8, H - 64); }
    c.restore();
  }
  let last = 0;
  function step(dt) { try { if (G && G.running && screen === 'play' && !paused) update(dt); } catch (e) { document.title = 'ERR ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]; } }
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    if (!AUTO) step(dt);
    try { render(dt); } catch (e) { document.title = 'ERR ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]; }
    if (qs.has('dbg') && !/^ERR/.test(document.title)) document.title = 'T ' + (G ? G.t.toFixed(1) + ' sp' + G.spawned + ' h' + G.handled + ' ' + screen : 'noG');
    requestAnimationFrame(frame);
  }

  /* ---------- 일시정지 ---------- */
  let paused = false;
  function pause(v) { paused = v; $('#pause').classList.toggle('hidden', !v); if (v) stopSay(); }
  $('#bPause').onclick = function () { pause(true); };
  $('#pGo').onclick = function () { pause(false); };
  $('#pHome').onclick = function () { pause(false); if (G) G.running = false; stopSay(); show('home'); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && screen === 'play' && G && G.running && !AUTO) pause(true); });

  /* ---------- 입력 ---------- */
  $('#cv').addEventListener('pointerdown', function (e) {
    if (!G || screen !== 'play' || paused) return; ac();
    const r = this.getBoundingClientRect(), x = (e.clientX - r.left) / L.K, y = (e.clientY - r.top) / L.K, sw = L.W / 3;
    const i = Math.max(0, Math.min(2, Math.floor(x / sw))), c = G.seats[i];
    if (c && c.state === 'wait' && y < L.H - 100) { sfx('pick'); setSel(c, true); }
  });
  document.addEventListener('keydown', function (e) {
    if (screen !== 'play' || !G || paused) return;
    if (/^[1-4]$/.test(e.key)) { const b = document.querySelectorAll('#opts .opt')[+e.key - 1]; if (b) b.click(); }
    else if (e.key === ' ') { e.preventDefault(); if (G.sel) say(G.sel.q.say); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const ws = G.seats.filter(function (c) { return c && c.state === 'wait'; }); if (!ws.length) return;
      let i = ws.indexOf(G.sel); i = (i + (e.key === 'ArrowRight' ? 1 : ws.length - 1)) % ws.length; setSel(ws[i], true);
    }
  });
  window.addEventListener('resize', function () { if (screen === 'play') layoutPlay(); });

  /* ---------- 상점 ---------- */
  let shopTab = 'decor';
  document.querySelectorAll('#shop .seg button').forEach(function (b) { b.onclick = function () { shopTab = b.dataset.t; sfx('pick'); renderShop(); }; });
  $('#sBack').onclick = function () { show('home'); };
  function renderShop() {
    $('#sCoins').textContent = S.coins;
    document.querySelectorAll('#shop .seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === shopTab); });
    const list = shopTab === 'decor' ? DECOR : MENUS, box = $('#shopList'); box.innerHTML = '';
    list.forEach(function (it) {
      const own = shopTab === 'decor' ? !!S.own[it.id] : !!S.menu[it.id];
      const d = document.createElement('div'); d.className = 'item' + (own ? ' own' : '');
      const sub = shopTab === 'menu' ? '코인이 1개 더 늘어요' : (it.p || '식당이 예뻐져요');
      d.innerHTML = '<div>' + it.n + '<small>' + sub + '</small></div>';
      const b = document.createElement('button');
      if (own) { b.textContent = '내 식당에 있어요'; b.disabled = true; }
      else { b.textContent = '🪙 ' + it.c; b.disabled = S.coins < it.c; b.onclick = function () { buy(it); }; }
      d.appendChild(b); box.appendChild(d);
    });
  }
  function buy(it) {
    if (S.coins < it.c) return;
    S.coins -= it.c; if (shopTab === 'decor') S.own[it.id] = 1; else S.menu[it.id] = 1;
    save(); sfx('win'); renderShop();
  }

  /* ---------- 시작 ---------- */
  syncSwitches();
  show('home');
  try { CL.mount($('#clHost')); CL.ready(function (i) { if (i.grade && !qs.get('g')) { S.grade = i.grade; save(); if (screen === 'home') renderHome(); } }); } catch (e) { }
  if (AUTO && !qs.has('ff')) setInterval(function () { step(0.05); }, 50);
  requestAnimationFrame(frame);
  if (qs.get('s')) {
    const sn = Math.max(1, Math.min(6, parseInt(qs.get('s'), 10) || 1));
    setTimeout(function () { startShift(S.grade, S.unit, sn); const ff = parseFloat(qs.get('ff') || 0); for (let i = 0; i < ff * 20 && screen === 'play'; i++) step(0.05); }, 50);
  }
  if (qs.get('shop')) setTimeout(function () { show('shop'); }, 50);
  window.__TD = { S: function () { return S; }, G: function () { return G; } };
})();
