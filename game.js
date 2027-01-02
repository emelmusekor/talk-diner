(function () {
  'use strict';
  window.addEventListener('error', function (e) { if (/[?&]auto/.test(location.search)) document.title = 'ERR ' + e.message + ' @' + e.lineno; (window.__errs = window.__errs || []).push(e.message); });
  const I = window.TD_ITEMS, A = window.TD_ART;
  const $ = function (s) { return document.querySelector(s); };
  const qs = new URLSearchParams(location.search);
  const AUTO = qs.has('auto'), AUTOV = qs.get('auto') || '', PACE = parseFloat(qs.get('pace') || 1) || 1;
  const KEY = 'talk-diner:v1';
  const BASEH = parseInt(qs.get('hp') || 5, 10); // 기본 하트
  const NR = 20; // 판 칸 수(18판 + 끝없는 도전 2판)

  /* ---------- 저장 ---------- */
  function def() { return { grade: 4, unit: 1, coins: 0, own: {}, menu: { toast: 1 }, prog: { 4: {}, 6: {} }, done: { 4: {}, 6: {} }, snd: true, voi: true, p2: { 4: {}, 6: {} }, att: { 4: {}, 6: {} }, p2m: 0, up: { timer: 0, helper: 0 }, cards: {}, best: {} }; }
  function load() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    const s = Object.assign(def(), (o && typeof o === 'object') ? o : {});
    const d = def();
    ['prog', 'done', 'p2', 'att'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = d[k]; [4, 6].forEach(function (g) { if (!s[k][g] || typeof s[k][g] !== 'object') s[k][g] = {}; }); });
    ['own', 'menu', 'cards', 'best'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = d[k]; });
    if (!s.up || typeof s.up !== 'object') s.up = d.up;
    s.up.timer = Math.max(0, Math.min(3, +s.up.timer || 0)); s.up.helper = Math.max(0, Math.min(3, +s.up.helper || 0));
    s.coins = Math.max(0, +s.coins || 0);
    s.grade = s.grade === 6 ? 6 : 4; s.unit = Math.max(1, Math.min(12, parseInt(s.unit, 10) || 1));
    return s;
  }
  let DECOR_ALL = false;
  let S = load();
  // 옛 6판 기록 → 새 칸으로 한 번 옮기기
  const OLDMAP = { 4: [0, 6, 2, 8, 12, 14], 6: [0, 1, 2, 8, 11, 14] };
  function migrate() {
    if (S.p2m) return;
    [4, 6].forEach(function (g) {
      Object.keys(S.prog[g] || {}).forEach(function (u) {
        const a = S.prog[g][u]; if (!Array.isArray(a)) return;
        const arr = S.p2[g][u] || new Array(NR).fill(0);
        a.forEach(function (v, i) { if (OLDMAP[g][i] !== undefined && (+v || 0) > (arr[OLDMAP[g][i]] || 0)) arr[OLDMAP[g][i]] = Math.min(3, +v || 0); });
        S.p2[g][u] = arr;
      });
    });
    S.p2m = 1;
  }
  migrate();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  if (qs.has('dev')) { S.coins = Math.max(S.coins, 5000); }
  if (qs.get('dev') === 'all') { DECOR_ALL = true; }
  if (qs.get('g')) S.grade = qs.get('g') === '6' ? 6 : 4;
  if (qs.get('u')) S.unit = Math.max(1, Math.min(12, parseInt(qs.get('u'), 10) || 1));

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
  const DECOR_T = { 4: [{ id: 'pawsign', n: '발바닥 간판', c: 130 }, { id: 'lantern', n: '빨간 초롱', c: 170 }], 6: [{ id: 'globe', n: '지구본', c: 130 }, { id: 'flags', n: '만국기', c: 170 }] };
  const MENUS = [
    { id: 'toast', n: '토스트', c: 0 }, { id: 'soup', n: '수프', c: 60 }, { id: 'burger', n: '햄버거', c: 120 }, { id: 'pasta', n: '파스타', c: 200 },
    { id: 'pizza', n: '피자', c: 300 }, { id: 'salad', n: '샐러드', c: 420 }, { id: 'cake', n: '케이크', c: 560 }, { id: 'icecream', n: '아이스크림', c: 720 }
  ];
  const MENU_T = { 4: [{ id: 'tteok', n: '떡볶이', c: 90 }, { id: 'gimbap', n: '김밥', c: 160 }, { id: 'odeng', n: '어묵', c: 240 }, { id: 'taiyaki', n: '붕어빵', c: 340 }], 6: [{ id: 'taco', n: '타코', c: 90 }, { id: 'ramen', n: '라멘', c: 160 }, { id: 'sushi', n: '초밥', c: 240 }, { id: 'crepe', n: '크레이프', c: 340 }] };
  // 한 판에 코인이 400 안팎 쌓여서 가게가 금방 다 채워졌다 → 값을 올려 여러 단원에 걸쳐 모으게
  const PRICE_X = 2.5;
  (function () { const done = []; [DECOR, DECOR_T[4], DECOR_T[6], MENUS, MENU_T[4], MENU_T[6]].forEach(function (a) { a.forEach(function (x) { if (done.indexOf(x) < 0) { done.push(x); x.c = Math.round(x.c * PRICE_X / 10) * 10; } }); }); })();
  const ALLMENU = MENUS.concat(MENU_T[4], MENU_T[6]);
  const ALLDECOR = DECOR.concat(DECOR_T[4], DECOR_T[6]);
  if (DECOR_ALL) { ALLDECOR.forEach(function (x) { S.own[x.id] = 1; }); ALLMENU.forEach(function (x) { S.menu[x.id] = 1; }); }
  const UP = {
    timer: { n: { 4: '모래시계', 6: '여행 시계' }, sub: function (l) { return '손님이 ' + (7 * l) + '% 더 기다려요'; }, cost: [300, 650, 1100] },
    helper: { n: { 4: '다람쥐 도우미', 6: '로봇 가이드' }, sub: function (l) { return '판마다 힌트 ' + l + '번'; }, cost: [380, 750, 1300] }
  };
  const WORLD = { 4: '동물 분식집', 6: '세계 푸드 트럭' };

  /* ---------- 판 정의 ---------- */
  const ZN = { 4: ['아침 장사', '점심 러시', '저녁 축제', '별밤 특별 영업', '끝없는 도전'], 6: ['공항 앞', '유럽 골목', '사막 야시장', '오로라 특별', '끝없는 도전'] };
  function R(z, ic, name, sub, kinds, N, int, pm, o) { return Object.assign({ z: z, ic: ic, name: name, sub: sub, kinds: kinds, N: N, int: int, pm: pm }, o || {}); }
  const RD = {
    4: [
      R(1, '👋', '인사 손님', '듣고 알맞게 대답해요', ['A', 'A', 'Cs'], 22, [6.8, 5.4], 1.05, { k: 3, heal: 2 }),
      R(1, '🍙', '그림 접시', '말한 낱말의 그림을 내요', ['D'], 22, [6.5, 5], 1.05, { k: 3, heal: 2 }),
      R(1, '🔤', '뜻 보고 영어', '우리말 → 영어 낱말', ['Cw', 'Cw', 'Cs'], 22, [6.5, 5], 1.0, { k: 3 }),
      R(1, '🅰️', '첫 글자 메뉴판', '빠진 첫 글자를 골라요', ['M'], 22, [6.5, 5], 1.05, { k: 3 }),
      R(2, '💭', '낱말 뜻 맞추기', '영어 낱말 → 우리말', ['F'], 25, [6.2, 4.8], 1.0, { k: 4 }),
      R(2, '🪧', '철자 간판 달기', '글자를 순서대로 눌러요', ['S'], 19, [8, 6.6], 1.1, { k: 4 }),
      R(2, '❓', '답 보고 질문', '대답 → 알맞은 질문', ['B', 'B', 'A'], 22, [6.2, 4.8], 1.0, { k: 4 }),
      R(2, '👑', 'VIP 손님', '왕관 손님은 코인 2배!', ['D', 'A', 'F'], 25, [6, 4.6], 0.95, { k: 4, vip: 0.3 }),
      R(2, '🔥', '점심 러시', '여러 가지를 섞어 빠르게', ['A', 'B', 'Cw', 'D'], 28, [5.4, 4], 0.9, { k: 4 }),
      R(3, '🎉', '축제 날', '코인 1.5배, 단체 손님도!', ['D', 'M', 'A', 'F'], 28, [5.2, 4], 0.92, { k: 4, heal: 3, fest: 1, swarm: 1 }),
      R(3, '🎧', '귀로만 그림 접시', '소리만 듣고 그림을 내요', ['D'], 22, [6.4, 5], 0.95, { k: 4, heal: 3, hide: 1 }),
      R(3, '✏️', '빠진 글자 간판', '가운데 글자를 채워요', ['N', 'S', 'M'], 22, [7, 5.6], 1.0, { k: 4 }),
      R(3, '🌙', '정전! 귀로만 영업', '깜깜해요. 소리만 들어요', ['A', 'B', 'D'], 22, [6, 4.8], 0.9, { k: 4, hide: 1, dark: 1 }),
      R(3, '🚌', '단체 손님', '한꺼번에 몰려와요', ['A', 'Cs', 'D', 'F'], 28, [5.2, 4], 0.9, { k: 4, heal: 3, swarm: 1 }),
      R(4, '⭐', '단골 총출동', '지난 단원까지 섞어요', ['A', 'B', 'Cw', 'D', 'F'], 28, [5.2, 4.1], 0.9, { k: 4, heal: 3, prev: 1 }),
      R(4, '⚡', '번개 낱말', '아주 빠르게!', ['D', 'F', 'Cw', 'M'], 32, [4.2, 3.2], 0.8, { k: 4, heal: 2 }),
      R(4, '🏆', '철자 대회', '지난 단원 철자 챔피언', ['S', 'N', 'S'], 19, [7.2, 5.8], 1.0, { k: 4, prev: 1 }),
      R(4, '🍽️', '음식 평론가', '평론가가 문제 3개를 내요', ['A', 'D', 'F', 'M'], 8, [6, 4.8], 0.95, { k: 4, boss: ['A', 'D', 'S'] }),
      R(5, '♾️', '끝없는 영업', '하트가 다할 때까지!', ['A', 'B', 'Cw', 'D', 'F', 'M', 'S'], 0, [6, 3.4], 0.9, { k: 4, endless: 1 }),
      R(5, '🌟', '단원 섞기 챔피언', '12단원을 모두 섞어요', ['A', 'B', 'Cw', 'D', 'F', 'M', 'N', 'S'], 0, [5.4, 3.2], 0.85, { k: 4, endless: 1, all: 1, hearts: 2 })
    ],
    6: [
      R(1, '🛫', '듣고 답하기', '손님 질문 → 알맞은 대답', ['A'], 24, [6.6, 5.2], 1.0, { k: 3, heal: 2 }),
      R(1, '🗣️', '답 보고 질문', '손님 대답 → 알맞은 질문', ['B', 'B', 'A'], 24, [6.6, 5.2], 1.0, { k: 3, heal: 2 }),
      R(1, '🔤', '뜻 보고 영어', '우리말 → 알맞은 영어', ['C'], 24, [6.4, 5], 0.95, { k: 3 }),
      R(1, '🧾', '빈칸 주문서', '빠진 낱말을 채워요', ['K'], 24, [6.6, 5.2], 1.0, { k: 3 }),
      R(2, '📝', '주문 받아 적기', '들은 말을 낱말 순서대로', ['H'], 13, [8.6, 7], 1.0, { k: 4 }),
      R(2, '🔍', '틀린 주문서 찾기', '틀린 줄을 찾아요', ['I'], 19, [8, 6.5], 1.0, { k: 3 }),
      R(2, '💬', '자연스러운 대화', '말이 이어지는 대화는?', ['J'], 19, [8, 6.5], 1.0, { k: 3 }),
      R(2, '📞', '배달 주문', '전화로 온 주문! 귀로만', ['H', 'A'], 18, [7.4, 6], 0.95, { k: 4, hide: 1, vip: 0.3 }),
      R(2, '🔥', '영업 러시', '여러 가지를 섞어 빠르게', ['A', 'B', 'C', 'K'], 26, [6.4, 5], 0.92, { k: 4 }),
      R(3, '🎪', '축제 날', '코인 1.5배, 단체 손님도!', ['A', 'J', 'K', 'B'], 24, [7.4, 6.2], 1.05, { k: 4, fest: 1, swarm: 1 }),
      R(3, '🔡', '철자 조각 간판', '조각을 이어 낱말을 만들어요', ['S', 'S', 'K'], 19, [8, 6.5], 1.0, { k: 4 }),
      R(3, '🌙', '정전! 귀로만 영업', '깜깜해요. 소리만 들어요', ['A', 'B', 'H'], 22, [6.4, 5], 0.88, { k: 4, hide: 1, dark: 1 }),
      R(3, '🚚', '단체 손님', '한꺼번에 몰려와요', ['I', 'K', 'H', 'A'], 24, [7.6, 6.2], 1.0, { k: 4, swarm: 1 }),
      R(3, '👑', '까다로운 VIP', '왕관 손님은 코인 2배!', ['A', 'B', 'K', 'I', 'J'], 27, [6.2, 4.8], 0.88, { k: 4, vip: 0.35 }),
      R(4, '⭐', '단골 총출동', '지난 단원까지 섞어요', ['A', 'B', 'C', 'K', 'J'], 25, [6.9, 5.6], 0.97, { k: 4, prev: 1 }),
      R(4, '⚡', '번개 받아 적기', '지난 단원 문장까지!', ['H', 'K'], 20, [7, 5.6], 0.95, { k: 4, prev: 1 }),
      R(4, '🧐', '틀린 주문서 스피드', '틀린 줄·대화를 빨리!', ['I', 'J', 'K'], 25, [7.4, 6.1], 1.0, { k: 4, prev: 1 }),
      R(4, '🍽️', '음식 평론가', '평론가가 문제 3개를 내요', ['A', 'B', 'K', 'J'], 8, [6.4, 5], 0.9, { k: 4, boss: ['K', 'I', 'H'] }),
      R(5, '♾️', '끝없는 영업', '하트가 다할 때까지!', ['A', 'B', 'C', 'K', 'J', 'I', 'H'], 0, [6.4, 3.8], 0.85, { k: 4, endless: 1 }),
      R(5, '🌏', '단원 섞기 챔피언', '12단원을 모두 섞어요', ['A', 'B', 'C', 'K', 'J', 'I', 'H', 'S'], 0, [5.8, 3.6], 0.8, { k: 4, endless: 1, all: 1, hearts: 2 })
    ]
  };
  const MODE_LABEL = { A: '알맞은 대답을 골라요', B: '알맞은 질문을 골라요', C: '알맞은 영어를 골라요', D: '알맞은 그림을 골라요', F: '알맞은 뜻을 골라요', M: '빠진 글자를 골라요', N: '빠진 글자를 골라요', S: '글자를 순서대로 눌러요', H: '영어 낱말을 순서대로 눌러요', I: '틀린 줄을 골라요', J: '자연스러운 대화를 골라요', K: '빈칸에 맞는 낱말을 골라요' };

  function stars(g, u) { const a = S.p2[g][u] || []; const r = []; for (let i = 0; i < NR; i++) r.push(Math.min(3, +a[i] || 0)); return r; }
  function allClear(g, u) { return stars(g, u).slice(0, 18).every(function (x) { return x >= 1; }); }
  function medal(g, u) { const a = stars(g, u).slice(0, 18), sum = a.reduce(function (x, y) { return x + y; }, 0); if (a.every(function (x) { return x >= 1; })) return sum >= 48 ? 3 : sum >= 36 ? 2 : 1; return 0; }
  const MEDAL = ['', '🥉', '🥈', '🥇'];
  function mastered(g, u) { const un = pool(g).units[u - 1]; let n = 0; un.keys.forEach(function (k) { if (S.done[g][k]) n++; }); return [n, un.keys.size]; }
  function perk() {
    return { pat: 1 + (S.own.clock ? 0.08 : 0) + (S.own.jar ? 0.08 : 0) + 0.07 * S.up.timer, coin: S.own.neon ? 1.15 : 1, hearts: S.own.bell ? BASEH + 1 : BASEH, menuBonus: Math.max(0, Object.keys(S.menu).length - 1), hints: S.up.helper };
  }
  function cardCount(g) { return designs(g).filter(function (d) { return S.cards[d.id]; }).length; }
  function designs(g) { return A.designs(g); }

  /* ---------- 소리 ---------- */
  let AC = null;
  function touch() { if (G) { G.idle = 0; G.away = false; } }
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, v, delay, slide) {
    if (!S.snd) return; const a = ac(); if (!a) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(v || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  const SFX = {
    ding: function () { const m = Math.pow(1.0595, Math.min(8, Math.max(0, (G ? G.combo : 0) - 1))); tone(880 * m, 0.15, 'sine', 0.14); tone(1320 * m, 0.25, 'sine', 0.12, 0.1); },
    coin: function () { tone(1200, 0.08, 'square', 0.05); tone(1800, 0.18, 'square', 0.05, 0.07); },
    bad: function () { tone(240, 0.3, 'sawtooth', 0.09, 0, 110); tone(160, 0.22, 'square', 0.06, 0.12, 90); },
    door: function () { tone(660, 0.12, 'triangle', 0.09); tone(880, 0.18, 'triangle', 0.09, 0.1); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.12, i * 0.12); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.12, i * 0.18); }); },
    pick: function () { tone(520, 0.05, 'sine', 0.06); },
    gold: function () { [1046, 1318, 1568, 2093].forEach(function (f, i) { tone(f, 0.2, 'triangle', 0.1, i * 0.07); }); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) { } }
  let voice = null, unhear = null;
  function pickVoice() { try { const vs = speechSynthesis.getVoices(); voice = vs.find(function (v) { return /en[-_]US/i.test(v.lang); }) || vs.find(function (v) { return /^en/i.test(v.lang); }) || null; } catch (e) { } }
  if (window.speechSynthesis) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { } }
  function canSpeak() { return !!window.speechSynthesis && !!voice; }
  function say(txt, force) {
    if ((!S.voi && !force) || !txt || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = S.grade === 4 ? 0.8 : 0.9; if (unhear) unhear(); unhear = ENGR.hear(u, function () { if (G && G.hide) noSound(); }); speechSynthesis.speak(u); } catch (e) { }
  }
  function stopSay() { try { if (unhear) unhear(); speechSynthesis.cancel(); } catch (e) { } }

  /* ---------- 화면 ---------- */
  let screen = 'home';
  function show(n) {
    screen = n;
    document.body.dataset.w = S.grade;
    ['home', 'play', 'result', 'shop'].forEach(function (s) { $('#' + s).classList.toggle('hidden', s !== n); });
    if (n === 'home') { renderHome(); setTimeout(function () { const nb = document.querySelector('#dayp .sbtn.next'); if (nb && screen === 'home' && !AUTO) nb.scrollIntoView({ block: 'center' }); }, 30); }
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
  function unlocked() {
    const th = MENU_T[S.grade].map(function (x) { return x.id; }), m = [];
    Object.keys(S.menu).forEach(function (k) { if (S.menu[k]) m.push(k); });
    const mine = m.filter(function (k) { return MENU_T[S.grade === 4 ? 6 : 4].every(function (x) { return x.id !== k; }); });
    // 이 학년 메뉴를 앞쪽에 두어 더 자주 보이게
    return mine.sort(function (a, b) { return (th.indexOf(b) >= 0 ? 1 : 0) - (th.indexOf(a) >= 0 ? 1 : 0); });
  }

  /* ---------- 홈 ---------- */
  let homeT = 0;
  function drawIdle(cv, t, o) {
    const L = fit(cv, 430, 200, o.K), c = L.c, W = L.W, H = L.H, CT = H - (o.ct || 118), ds = designs(S.grade);
    c.clearRect(0, 0, W, H);
    A.drawBack(c, W, H, t, S.own, S.grade, unlocked());
    const xs = [W / 2 - o.sp, W / 2, W / 2 + o.sp];
    [0, 1, 2].forEach(function (i) {
      const d = ds[(o.off + i * 3) % ds.length];
      c.save(); c.translate(xs[i], CT + o.dy); c.scale(o.cs, o.cs);
      A.drawChar(c, d, A.SHIRTS[(o.off + i * 2) % A.SHIRTS.length], o.mood || 'idle', t + i, i);
      c.restore();
    });
    const un = unlocked();
    const dishes = o.dish ? [{ id: un[0] }, { id: un[un.length - 1] }, { id: un[Math.floor(un.length / 2)] }] : [null, null, null];
    A.drawCounter(c, W, H, t, S.own, xs, dishes, 0, S.grade);
  }
  function renderHome() {
    syncSwitches();
    $('#hCoins').textContent = S.coins;
    { const ng = nextGoal(); $('#hShop').classList.toggle('pulse', !!ng && S.coins >= ng.c); }
    document.querySelectorAll('.seg button[data-g]').forEach(function (b) { b.classList.toggle('on', +b.dataset.g === S.grade); });
    const g = S.grade, box = $('#units'); box.innerHTML = '';
    $('#signSub').textContent = WORLD[g];
    pool(g).units.forEach(function (un) {
      const b = document.createElement('button'); b.className = 'tile' + (un.n === S.unit ? ' on' : '');
      const m = mastered(g, un.n), md = medal(g, un.n);
      b.title = un.titleKo; b.innerHTML = '<span class="md">' + MEDAL[md] + '</span><span class="n">' + un.n + '일</span>';
      b.onclick = function () { S.unit = un.n; save(); sfx('pick'); renderHome(); };
      box.appendChild(b);
    });
    renderDay();
  }
  function nextGoal() {
    const g = S.grade, c = [];
    (shopDecor(g)).forEach(function (x) { if (!S.own[x.id]) c.push({ n: x.n, c: x.c }); });
    (MENU_T[g].concat(MENUS)).forEach(function (x) { if (!S.menu[x.id]) c.push({ n: x.n, c: x.c }); });
    ['timer', 'helper'].forEach(function (k) { const lv = S.up[k]; if (lv < 3) c.push({ n: UP[k].n[g] + ' ' + (lv + 1) + '단계', c: UP[k].cost[lv] }); });
    c.sort(function (a, b) { return a.c - b.c; });
    return c[0] || null;
  }
  function shopDecor(g) { return DECOR_T[g].concat(DECOR); }
  function starStr(n) { return '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>'; }
  function renderDay() {
    const g = S.grade, u = S.unit, un = pool(g).units[u - 1], st = stars(g, u), box = $('#dayp'), rd = RD[g];
    try { CL.open({ grade: g, unit: u, done: st.filter(function (x) { return x > 0; }).length, starSum: st.reduce(function (x, y) { return x + y; }, 0), learned: mastered(g, u)[0], total: mastered(g, u)[1] }); } catch (e) { }
    let nextI = st.slice(0, 18).findIndex(function (x) { return x === 0; });
    const cleared = nextI < 0; if (cleared) nextI = -1;
    const openEnd = cleared || qs.has('dev');
    const freeAll = qs.has('solo') || qs.has('dev') || AUTO, at = S.att[g][u] || [];
    function isOpen(i) { if (freeAll || i === 0 || i >= 18) return true; for (let j = i - 1; j < 18; j++) if (st[j] > 0 || at[j]) return true; return false; }
    const mm = mastered(g, u);
    let h = '<h3>' + u + '일차 · ' + un.title + '</h3><div class="sub">' + un.titleKo + ' · 익힌 표현 🌟 ' + mm[0] + '/' + mm[1] + (medal(g, u) ? ' ' + MEDAL[medal(g, u)] : '') + '</div>';
    for (let z = 1; z <= 5; z++) {
      const idx = []; rd.forEach(function (r, i) { if (r.z === z) idx.push(i); });
      if (z === 5 && !openEnd) {
        h += '<div class="grp z5 lock"><h4>' + ZN[g][4] + '</h4><div class="lk">18판을 모두 깨면 열려요</div></div>'; continue;
      }
      h += '<div class="grp z' + z + '"><h4>' + ZN[g][z - 1] + '</h4><div class="shifts">';
      idx.forEach(function (i) { h += sbtn(i + 1, st[i], nextI === i, z === 5 ? S.best[g + ':' + u + ':' + (i + 1)] : null, !isOpen(i)); });
      h += '</div></div>';
    }
    box.innerHTML = h;
    box.querySelectorAll('.sbtn:not(.lock)').forEach(function (b) { b.onclick = function () { ac(); prepAsk(g, u, +b.dataset.s); }; });
    if (nextI >= 0) { const nb = box.querySelector('.sbtn.next'); if (nb && !renderDay._once) { renderDay._once = 1; } }
  }
  function sbtn(s, n, next, best, lock) {
    const d = RD[S.grade][s - 1];
    if (lock) return '<button class="sbtn lock" disabled><span class="ic">🔒</span><span class="nm">' + s + '. ???<small>앞 판을 마치면 열려요</small></span></button>';
    return '<button class="sbtn' + (next ? ' next' : '') + '" data-s="' + s + '"><span class="ic">' + d.ic + '</span><span class="nm">' + s + '. ' + d.name + '<small>' + (best ? '기록 ' + best + '명' : d.sub) + '</small></span><span class="st">' + starStr(n) + '</span></button>';
  }
  document.querySelectorAll('.seg button[data-g]').forEach(function (b) { b.onclick = function () { S.grade = +b.dataset.g; save(); sfx('pick'); document.body.dataset.w = S.grade; renderHome(); }; });
  $('#hShop').onclick = function () { ac(); sfx('pick'); show('shop'); };

  /* ---------- 판 ---------- */
  let G = null, cid = 0, L = null;
  let NOSND = false; try { NOSND = sessionStorage.getItem('td-nosnd') === '1'; } catch (e) { }
  const FAILS = {}, HEAL_EVERY = parseInt(qs.get('heal') || 5, 10);
  const rnd = Math.random;
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- 영업 준비(판마다 고르기) ---------- */
  const PREP = [
    { ic: '🐢', n: '느긋하게', sub: '손님이 오래 기다려요', sub2: '코인은 조금', pat: 1.25, coin: 0.8, sp: 1.2 },
    { ic: '🍳', n: '보통', sub: '늘 하던 대로', sub2: '', pat: 1, coin: 1, sp: 1 },
    { ic: '🚀', n: '바쁘게', sub: '손님이 빨리 와요', sub2: '코인 1.5배!', pat: 0.88, coin: 1.5, sp: 0.75 }
  ];
  let PREP_LAST = 1, prepGo = null;
  function prepAsk(g, u, s) {
    if (AUTO) { startShift(g, u, s); return; }
    const box = $('#prepOpts'); box.innerHTML = '';
    PREP.forEach(function (p, i) {
      const b = document.createElement('button'); b.className = 'pp' + (i === PREP_LAST ? ' last' : '') + (i === 2 ? ' hot' : '');
      b.innerHTML = '<span class="pi">' + p.ic + '</span><b>' + p.n + '</b><small>' + p.sub + '</small><small class="c">' + (p.sub2 || '&nbsp;') + '</small>';
      b.onclick = function () { prepClose(); startShift(g, u, s, i); };
      box.appendChild(b);
    });
    $('#prep').classList.remove('hidden'); prepGo = function (i) { prepClose(); startShift(g, u, s, i); };
  }
  function prepClose() { $('#prep').classList.add('hidden'); prepGo = null; }
  $('#prepX').onclick = prepClose;

  /* ---------- 장사 중 갈림길(판 중간에 한 번 더 고르기) ---------- */
  const FORK = [
    { ic: '🔥', n: '손님 몰이!', sub: '다음 4명 코인 2배', sub2: '손님이 빨리 와요', pat: 0.9, coin: 2, sp: 0.7 },
    { ic: '☕', n: '숨 돌리기', sub: '하트 +1', sub2: '다음 4명은 느긋해요', pat: 1.25, coin: 1, sp: 1.25 }
  ];
  let forkOn = false, forkT = 0;
  function forkAt() { const t = G.total; if (G.d.endless || G.d.boss || t < 18 || AUTO) return []; return t >= 24 ? [Math.round(t * 0.35), Math.round(t * 0.7)] : [Math.round(t * 0.5)]; }
  function forkOpen() {
    forkOn = true; paused = true; stopSay();
    const box = $('#forkOpts'); box.innerHTML = '';
    FORK.forEach(function (p, i) {
      const b = document.createElement('button'); b.className = 'pp' + (i === 0 ? ' hot' : '');
      b.innerHTML = '<span class="pi">' + p.ic + '</span><b>' + p.n + '</b><small>' + (i === 1 && G.hearts >= G.maxH ? '코인 +30' : p.sub) + '</small><small class="c">' + p.sub2 + '</small>';
      b.onclick = function () { forkPick(i); };
      box.appendChild(b);
    });
    $('#fork').classList.remove('hidden'); sfx('gold');
    clearTimeout(forkT); forkT = setTimeout(function again() { if (!forkOn) return; if ($('#pause').classList.contains('hidden')) forkPick(1); else forkT = setTimeout(again, 4000); }, 8000); // 8초 동안 고르지 않으면 숨 돌리기
  }
  function forkPick(i) {
    if (!forkOn) return; forkOn = false; clearTimeout(forkT); $('#fork').classList.add('hidden'); paused = false;
    const f = FORK[i]; G.fk = { n: 4, pat: f.pat, coin: f.coin, sp: f.sp, ic: f.ic };
    if (i === 1) { if (G.hearts < G.maxH) { G.hearts++; buildHearts(); } else { S.coins += 30; G.earned += 30; } }
    G.spawnT = Math.min(G.spawnT, 1.2); sfx('pick'); banner(i === 0 ? '손님 몰이! 코인 2배' : '숨 돌리기'); hud();
  }

  /* 반 대결 판: 하트·갈림길 없이 시간이 끝날 때까지. 손님이 오는 빠르기와 기다리는 시간은 모두 같고, 꾸미기·도구 덕은 점수에 넣지 않아요 */
  const LIVED = {
    4: R(2, '', '반 대결', '', ['A', 'D', 'F', 'Cw', 'M', 'B'], 0, [1, 1], 1.35, { k: 4, endless: 1, live: 1 }),
    6: R(2, '', '반 대결', '', ['A', 'B', 'C', 'K', 'J'], 0, [1, 1], 1.5, { k: 4, endless: 1, live: 1 })
  };
  function startShift(g, u, s, pi, lv) {
    pi = (pi === 0 || pi === 2) ? pi : 1; if (!lv) PREP_LAST = pi;
    stopSay();
    S.grade = g; S.unit = u; save();
    try { CL.begin(); } catch (e) { }
    const P = pool(g), d = lv ? LIVED[g] : RD[g][s - 1], pk = lv ? { pat: 1, coin: 1, hearts: BASEH, menuBonus: 0, hints: 2 } : perk();
    const units = d.all ? Array.from({ length: 12 }, function (_, i) { return i + 1; }) : d.prev ? Array.from({ length: u }, function (_, i) { return i + 1; }) : [u];
    const hide = !!d.hide && S.voi && canSpeak() && !NOSND;
    const fkey = g + ':' + u + ':' + s, help = !lv && (FAILS[fkey] || 0) >= 2;
    const maxH = (d.hearts ? d.hearts + (pk.hearts - BASEH) : pk.hearts) + (help ? 1 : 0);
    G = {
      running: true, g: g, u: u, s: s, d: d, P: P, units: units, hide: hide, hearts: maxH, maxH: maxH, lost: 0, earned: 0, handled: 0, spawned: 0, total: d.endless ? 99999 : d.N + (d.boss ? 1 : 0),
      fk: null, forks: undefined, custs: [], queue: [], seats: [null, null, null], t: 0, spawnT: 0.6, missed: new Map(), newKeys: 0, combo: 0, phase: 'main', sel: null, parts: [], decks: {},
      shake: 0, bell: 0, redoList: [], ending: 0, fail: false, missL: [], k: d.k || 4, pk: pk, bot: 0, redoN: 0, served: 0, okN: 0, hints: pk.hints + (help ? 1 : 0), help: help, fkey: fkey, newCards: [], swarmDone: false, bossDone: false,
      pat: ((g === 4 ? 21 : 18) * d.pm * (1 - 0.012 * (u - 1))) * pk.pat * (help ? 1.15 : 1) * PREP[pi].pat, pi: pi, pcoin: PREP[pi].coin, psp: PREP[pi].sp, live: lv ? { sc: lv.sc || 0, guests: [], sentAt: -99 } : null
    };
    if (!d.endless && d.kinds.length === 1 && !d.boss) { const dn = deck(d.kinds[0]).length; if (dn && dn * 3 < d.N) G.total = Math.max(12, dn * 3); }
    G.total0 = G.total;
    if (lv) { G.running = false; ownCps = 0; $('#hTitle').textContent = u + '단원'; hud(); show('play'); $('#pause').classList.add('hidden'); $('#toast').innerHTML = ''; $('#banner').classList.remove('show'); renderPanel(); layoutPlay(); return; }
    $('#hTitle').textContent = u + '일차 · ' + d.name + (pi !== 1 ? ' ' + PREP[pi].ic : '');
    buildHearts(); hud();
    show('play'); $('#pause').classList.add('hidden');
    $('#toast').innerHTML = '';
    renderPanel(); layoutPlay();
    const first = RD[g].findIndex(function (r) { return r.z === d.z; }) === s - 1;
    banner(help ? '다시 도전! 하트와 힌트가 늘었어요' : first ? ZN[g][d.z - 1] + ' 시작!' : d.fest ? '축제 날! 코인 1.5배' : d.dark ? '정전이에요!' : '영업 시작!'); sfx('door');
  }
  function buildHearts() {
    let h = '';
    for (let i = 0; i < G.maxH; i++) h += '<svg class="ht" id="ht' + i + '" viewBox="0 0 24 22"><path d="M12 21C5 15 1 11 1 6.5 1 3.5 3.5 1 6.5 1 8.7 1 10.8 2.3 12 4.4 13.2 2.3 15.3 1 17.5 1 20.5 1 23 3.5 23 6.5 23 11 19 15 12 21z" stroke="#5b3a29" stroke-width="2" fill="#ff5c7a"/></svg>';
    $('#hHearts').innerHTML = h;
  }
  function hud() {
    for (let i = 0; i < G.maxH; i++) { const e = $('#ht' + i); if (e) e.querySelector('path').setAttribute('fill', i < G.hearts ? '#ff5c7a' : '#e9d9c8'); }
    $('#hProg').textContent = G.phase === 'redo' ? '단골손님 다시' : G.d.endless ? '손님 ' + G.served + '명' : '손님 ' + Math.min(G.handled, G.total) + '/' + G.total + (G.fk ? ' ' + G.fk.ic + G.fk.n : '');
    $('#pCoins').textContent = G.live ? G.live.sc : S.coins;
  }
  function banner(t) { const b = $('#banner'); b.textContent = t; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
  function toast(t, cls) { const el = $('#toast'); el.innerHTML = '<div class="' + (cls || '') + '">' + t + '</div>'; clearTimeout(toast._t); toast._t = setTimeout(function () { el.innerHTML = ''; }, 2600); }

  /* 문제 뽑기 */
  function deck(mode) {
    const list = []; G.units.forEach(function (n) { (G.P.units[n - 1][mode] || []).forEach(function (it) { list.push(it); }); });
    // 이 단원 재료가 적으면 앞 단원 것을 복습으로 섞는다
    if (list.length < 8 && !G.d.all && !G.d.prev) for (let n = G.u - 1; n >= 1 && list.length < 8; n--) (G.P.units[n - 1][mode] || []).forEach(function (it) { list.push(it); });
    const un = I.shuffle(list.filter(function (it) { return !S.done[G.g][it.keys[0]]; }), rnd), dn = I.shuffle(list.filter(function (it) { return S.done[G.g][it.keys[0]]; }), rnd);
    return un.concat(dn);
  }
  function itemFor(mode) {
    let dk = G.decks[mode];
    if (!dk || !dk.length) dk = G.decks[mode] = deck(mode);
    if (!dk.length) return null;
    let it = dk.shift();
    if (G.last && it.keys[0] === G.last && dk.length) { dk.push(it); it = dk.shift(); }
    G.last = it.keys[0];
    return it;
  }
  function modesOf(list) { return list.filter(function (m) { return G.units.some(function (n) { return (G.P.units[n - 1][m] || []).length >= 1; }); }); }
  function nextItem() {
    let modes = modesOf(G.d.kinds); if (!modes.length) modes = ['A'];
    for (let t = 0; t < 6; t++) { const it = itemFor(modes[Math.floor(rnd() * modes.length)]); if (it) return it; }
    return itemFor('A');
  }
  function kFor(it) { return (it.mode === 'I' || it.mode === 'J') ? Math.min(G.k, 3) : G.k; }
  function stagePat(q, mul) { return Math.max(10, G.pat * (mul || 1) + Math.min(6, (q.bub || '').length * 0.07)) + q.extraT + readT(q); }
  // 손님 말과 영어 보기를 읽는 시간. 손님이 기다리는 시간과 다음 손님이 오는 간격에 더해요
  // 맞힌 주문에서 1초에 몇 글자를 읽는지 재서(5~8글자 사이) 천천히 읽는 학생에게는 더 길게 줘요. 아직 모를 때와 읽다가 늦었을 때는 넉넉하게 줘요
  let ownCps = 0;
  function engOf(q) { return [q.bub].concat(q.type === 'build' ? q.parts.join(' ') : q.opts.map(function (o) { return o.t; })); }
  function readT(q) { return ENGR.extra(engOf(q), ownCps ? Math.max(5, Math.min(8, ownCps)) : !G.live ? 5 : G.d.z === 1 ? 6 : 7, G.live ? 32 : 45); }
  function notePace(c) {
    const n = ENGR.extra(engOf(c.q), 1, 999); if (n < 20 || c.at == null) return;
    const v = Math.max(4, Math.min(10, n / Math.max(1, G.t - c.at - 2))); ownCps = ownCps ? ownCps * 0.7 + v * 0.3 : v;
  }
  function spawn(item, redo, o) {
    o = o || {};
    const q = I.makeQ(G.P, item, kFor(item), rnd);
    let pat = stagePat(q, o.mul);
    if (redo) pat = 45 + q.extraT + readT(q) * busyN(); // 앞 손님 것을 읽는 동안 기다려 줘요
    const ds = designs(G.g);
    const vip = !redo && !o.boss && rnd() < (G.d.vip || 0), gold = G.live ? !o.guest && G.spawned % 8 === 0 : !redo && !vip && !o.boss && rnd() < (G.d.fest ? 0.16 : 0.06); // 대결에서는 여덟째 손님마다 똑같이
    if (vip) pat *= 0.85; if (gold) pat *= 1.15;
    let fkm = null; if (!redo && !o.boss && G.fk && G.fk.n > 0) { fkm = G.fk; pat *= fkm.pat; G.fk.n--; if (G.fk.n <= 0) G.fk = null; }
    const c = { id: ++cid, q: q, txt: q.bub, design: ds[Math.floor(rnd() * ds.length)], shirt: gold ? '#ffd43b' : vip ? '#b197fc' : A.SHIRTS[Math.floor(rnd() * A.SHIRTS.length)], x: (L ? L.W : 900) + 80, y: 0, s: 1, seat: -1, state: 'wait', hold: 0, out: false, outT: 0, pat: pat, patMax: pat, redo: !!redo, ph: rnd() * 6, dish: null, ty: 0, vip: vip, gold: gold, bi: 0, used: [], strikes: 0, boss: false };
    if (o.boss) {
      c.boss = true; c.stages = o.boss; c.si = 0; c.bossOK = 0; c.bossBad = 0; c.q = c.stages[0]; c.txt = c.q.bub;
      c.pat = c.patMax = stagePat(c.q, 1.5); c.design = Object.assign({}, ds[Math.floor(rnd() * ds.length)], { acc: null }); c.shirt = '#e03131';
    }
    if (fkm) { c.fk = fkm.ic; c.fkCoin = fkm.coin; }
    if (o.guest) c.guest = o.guest;
    c.y = L ? L.H : 400;
    G.custs.push(c);
    const fs = G.seats.indexOf(null);
    if (fs >= 0) { seat(c, fs); } else G.queue.push(c);
    return c;
  }
  function bossStages() {
    const out = [];
    G.d.boss.forEach(function (m) {
      let it = null; for (let t = 0; t < 4 && !it; t++) it = itemFor(G.units.some(function (n) { return (G.P.units[n - 1][m] || []).length; }) ? m : 'A');
      out.push(I.makeQ(G.P, it, kFor(it), rnd));
    });
    return out;
  }
  function seat(c, i) {
    c.seat = i; G.seats[i] = c; sfx('door');
    if (!G.sel) setSel(c, true);
  }
  function active() { return G.seats.some(Boolean) || G.queue.length; }
  function busyN() { return G.queue.length + G.seats.filter(function (c) { return c && c.state === 'wait'; }).length; }
  // 한 판 시간표(초): 새 손님은 SHUT까지 받고, 놓친 손님은 LAST 안에 끝날 만큼만 다시 와요
  const SHUT = 240, LAST = 282;
  function perGuest() { if (G.hN !== G.handled) { G.hN = G.handled; G.hT = G.t; } return G.hT / Math.max(1, G.hN); } // 손님 한 명에 걸린 시간
  function waiting() { return G.queue.length > 0 || G.seats.some(function (c) { return c && c.state === 'wait'; }); }

  /* 선택·패널 */
  function setSel(c, speak) { G.sel = c; if (c && c.at == null) c.at = G.t; renderPanel(); if (c && speak) sayPrompt(c); }
  function sayPrompt(c) { if (c.q.say) say(c.q.say); }
  function autoSel() {
    let best = null;
    G.seats.forEach(function (c) { if (c && c.state === 'wait' && (!best || c.pat / c.patMax < best.pat / best.patMax)) best = c; });
    setSel(best, true);
  }
  function slotsHtml(c) {
    const q = c.q;
    return shown(q).map(function (t, i) { return '<span class="sl' + (i < c.bi ? ' on' : '') + (i === c.bi ? ' cur' : '') + '">' + (i < c.bi ? esc(t) : '') + '</span>'; }).join('');
  }
  function renderPanel() {
    const c = G && G.sel, op = $('#opts'); op.innerHTML = ''; op.className = '';
    const sl = $('#slots'); sl.innerHTML = '';
    const hb = $('#hint');
    if (!c) { $('#nosnd').style.display = 'none'; $('#prmt').textContent = '손님을 기다려요…'; $('#prmk').textContent = ''; $('#spk').style.visibility = 'hidden'; hb.style.display = 'none'; return; }
    const q = c.q;
    $('#spk').style.visibility = q.say ? 'visible' : 'hidden';
    const hid = G.hide && q.say;
    $('#nosnd').style.display = hid ? '' : 'none';
    if (hid) { $('#prmt').textContent = '🔊 눌러서 다시 들어요'; $('#prmk').textContent = MODE_LABEL[q.mode]; }
    else if (q.mode === 'I' || q.mode === 'J') { $('#prmt').textContent = q.prompt; $('#prmk').textContent = ''; }
    else if (q.mode === 'C') { $('#prmt').textContent = q.prompt + (q.emoji ? ' ' + q.emoji : ''); $('#prmk').textContent = MODE_LABEL.C; }
    else { $('#prmt').textContent = q.prompt; $('#prmk').textContent = MODE_LABEL[q.mode] + (q.promptKo && q.mode !== 'D' && ((q.mode !== 'A' && q.mode !== 'B') || G.help) ? ' · ' + q.promptKo : ''); }
    hb.style.display = G.hints > 0 ? '' : 'none'; $('#hintN').textContent = G.hints;
    if (q.type === 'build') {
      op.className = 'chips'; sl.innerHTML = slotsHtml(c);
      q.parts.forEach(function (p, i) {
        const b = document.createElement('button'); b.className = 'opt chip2' + (c.used[i] ? ' used' : ''); b.textContent = q.disp ? q.disp[i] : p;
        b.onclick = function () { tapPart(i, b); }; op.appendChild(b);
      });
      return;
    }
    op.className = optsCls(q);
    q.opts.forEach(function (o, i) {
      const b = document.createElement('button'); b.className = 'opt' + (o.gone ? ' gone' : ''); b.innerHTML = '<span class="k">' + (i + 1) + '</span>';
      const sp = document.createElement('span'); sp.className = 't'; sp.textContent = o.t; b.appendChild(sp);
      b.onclick = function () { answer(i, b); };
      op.appendChild(b);
    });
  }
  // 소리가 안 나는 기기: 들을 말을 글자로 보여 줘요(3초 안에 소리가 시작되지 않을 때도)
  function noSound() { NOSND = true; try { sessionStorage.setItem('td-nosnd', '1'); } catch (e) { } if (G) { G.hide = false; renderPanel(); } }
  $('#nosnd').onclick = function () { touch(); noSound(); };
  $('#spk').onclick = function () { touch(); ac(); if (G && G.sel) say(G.sel.q.say); };
  $('#hint').onclick = function () {
    touch(); ac(); const c = G && G.sel; if (!c || c.state !== 'wait' || G.hints <= 0 || G.ending) return;
    const q = c.q;
    if (q.type === 'build') {
      const i = q.parts.findIndex(function (p, k) { return !c.used[k] && partOK(q, k, c.bi); }); if (i < 0) return;
      G.hints--; sfx('gold'); tapPart(i, null, true); return;
    }
    const w = q.opts.filter(function (o) { return !o.ok && !o.gone; }); if (w.length < 2) return;
    w[Math.floor(rnd() * w.length)].gone = true; G.hints--; sfx('gold'); renderPanel();
  };

  /* 답하기 */
  function resolve(c, ok, why) { if (c.boss) bossStep(c, ok, why); else if (ok) serve(c); else wrong(c, why); }
  function answer(i, btn) {
    const c = G && G.sel; if (!c || c.state !== 'wait' || c.seat < 0 || G.ending || c.q.type === 'build') return;
    touch(); ac();
    const q = c.q, ok = !!q.opts[i].ok;
    if (!ok && btn) btn.classList.add('no');
    resolve(c, ok, 'wrong');
    if (!c.boss) fbShow(q, i);
  }
  // 뜻이 같은 다른 어순도 맞게 받아요
  function shown(q) { return q.paths ? q.paths[0].d : q.target; }
  function paths(q) { if (q.mode !== 'H') return []; return q.paths || (q.paths = ENGR.orders(q.target)); }
  function partOK(q, i, bi) { return q.tdisp ? q.disp[i] === q.tdisp[bi] : q.parts[i] === q.target[bi]; }
  function tapPart(i, btn, free) {
    const c = G && G.sel; if (!c || c.state !== 'wait' || c.seat < 0 || G.ending || c.q.type !== 'build' || c.used[i]) return;
    touch(); ac();
    const q = c.q;
    const go = paths(q).filter(function (p) { return ENGR.norm(p.t[c.bi]) === ENGR.norm(q.parts[i]); });
    if (q.mode === 'H' ? go.length : partOK(q, i, c.bi)) {
      if (q.mode === 'H') { q.paths = go; q.target = go[0].t; q.tdisp = q.target.map(function (x) { return q.disp[q.parts.indexOf(x)]; }); }
      c.used[i] = 1; c.bi++; sfx('pick');
      if (c.bi >= q.target.length) { resolve(c, true, 'wrong'); if (!c.boss) fbBuild(c); }
      else { $('#slots').innerHTML = slotsHtml(c); const bs = $('#opts').children[i]; if (bs) bs.classList.add('used'); }
    } else {
      c.strikes++; c.pat -= c.patMax * 0.14; G.combo = 0; G.shake = 0.2; sfx('bad');
      if (btn) { btn.classList.add('no'); setTimeout(function () { btn.classList.remove('no'); }, 350); }
      if (c.strikes >= 3) { resolve(c, false, 'wrong'); if (!c.boss) fbBuild(c, true); }
    }
  }
  function fbBuild(c, bad) {
    try {
      const q = c.q; $('#opts').innerHTML = ''; $('#opts').className = '';
      $('#slots').innerHTML = shown(q).map(function (t) { return '<span class="sl on' + (bad ? ' bad' : '') + '">' + esc(t) + '</span>'; }).join('');
    } catch (e) { }
  }
  function optsCls(q) { return (q.big ? 'emo ' : '') + (q.mode === 'I' || q.mode === 'J' ? 'lines' : ''); }
  function fbShow(q, i) {
    try {
      const op = $('#opts'); op.innerHTML = ''; op.className = optsCls(q);
      q.opts.forEach(function (o, k) {
        const b = document.createElement('button'); b.className = 'opt fb' + (o.ok ? ' yes' : (k === i ? ' no' : '')) + (o.gone ? ' gone' : '');
        b.innerHTML = '<span class="k">' + (k + 1) + '</span>'; const sp = document.createElement('span'); sp.className = 't'; sp.textContent = o.t; b.appendChild(sp); op.appendChild(b);
      });
      $('#prmt').textContent = q.prompt + (q.mode === 'C' && q.emoji ? ' ' + q.emoji : ''); $('#prmk').textContent = (q.mode === 'D' || q.mode === 'A' || q.mode === 'B') ? q.promptKo : '';
    } catch (e) { }
  }
  function markDone(q) {
    q.keys.forEach(function (k) { if (!S.done[G.g][k]) { S.done[G.g][k] = 1; G.newKeys++; } });
  }
  function giveCard(c) {
    const id = c.design.id; if (!id) return;
    if (!S.cards[id]) { S.cards[id] = 1; G.newCards.push(c.design); S.coins += 15; G.earned += 15; if (!G.live) { particles(c, '새 친구! ' + c.design.nm, '#2b8a3e', 52); sfx('gold'); } }
    else S.cards[id]++;
  }
  function serve(c) {
    if (!G.live) notePace(c); c.state = 'happy'; c.hold = 0.95;
    const fr = c.pat / c.patMax;
    G.combo++;
    let coins = 10 + G.pk.menuBonus + Math.round(5 * fr) + Math.min(5, Math.max(0, G.combo - 2));
    if (c.vip) coins *= 2; if (c.gold) coins *= 3; if (c.fkCoin) coins *= c.fkCoin;
    if (G.d.fest) coins = Math.round(coins * 1.5);
    if (c.boss) coins = Math.round(coins * (c.bossBad ? 1.5 : 4));
    coins = Math.round(coins * G.pk.coin * G.pcoin);
    if (c.redo) coins = Math.round(coins * 0.6);
    if (G.live) { coins = (10 + Math.round(5 * fr) + Math.min(5, Math.max(0, G.combo - 2))) * (c.guest || c.gold ? 2 : 1); G.live.sc += coins; LIVE.answer(true, G.live.sc); }
    S.coins += coins; G.earned += coins;
    const mn = unlocked(); c.dish = { id: mn[Math.floor(rnd() * mn.length)] };
    if (c.boss) { if (!c.q.noMark) markDone(c.q); } else markDone(c.q);
    if (!c.redo) { G.handled++; G.served++; giveCard(c); }
    if (S.own.bell) G.bell = 0.6;
    if (!c.redo && !c.boss && G.combo > 0 && G.combo % 5 === 0 && G.hearts < G.maxH) { G.hearts++; particles(c, '하트 +1', '#e03131', 52); }
    else if (!c.redo && !c.boss && !G.d.endless && ++G.okN % healN() === 0 && G.hearts < G.maxH) { G.hearts++; particles(c, '하트 +1', '#e03131', 52); }
    particles(c, '+' + coins, c.gold || c.vip || c.boss ? '#e8590c' : '#b8860b'); for (let i = 0; i < (c.gold || c.boss ? 12 : 6); i++) pHeart(c);
    sfx(c.gold || c.boss ? 'gold' : 'ding'); setTimeout(function () { sfx('coin'); }, 120);
    if (G.combo >= 3) { c.combo = G.combo; particles(c, '콤보 ' + G.combo, '#e8590c', 26); }
    if (c.seat >= 0) G.hop = { seat: c.seat, t: 0 };
    if (G.combo >= 5 && G.combo % 5 === 0) confetti();
    say(c.q.answerEn);
    if (c.redo) toast('다시 맞혔어요! 멋져요! 🌟', 'good');
    if (c.boss && !c.bossBad) toast('평론가가 별 다섯 개를 줬어요! ⭐', 'good');
    if (!c.redo) { const tt = $('#toast div'); if (tt && /miss/.test(tt.className)) $('#toast').innerHTML = ''; }
    G.sel = null; hud(); autoSelLater();
  }
  // 몇 명을 맞히면 하트가 하나 돌아오는지. 손님이 많은 판은 더 자주 돌아와요(d.heal)
  function healN() { return G.d.heal || (G.d.z <= 1 ? HEAL_EVERY - 2 : G.d.z === 2 ? HEAL_EVERY - 1 : HEAL_EVERY); }
  function autoSelLater(ms) { renderPanel(); if (G) G.selT = (ms || 350) / 1000; }
  function loseHeart(c, why) {
    const q = c.q; if (why === 'late') { G.lateN = (G.lateN || 0) + 1; if (!G.live && !G.away && c === G.sel && ownCps) ownCps = Math.max(5, Math.min(8, ownCps) * 0.8); }
    if (G.live) { // 대결: 하트는 줄지 않고, 놓친 손님은 친구 가게로 가요
      if (why !== 'late') { G.live.sc = Math.max(0, G.live.sc - 5); particles(c, '-5', '#e03131', 26); } LIVE.answer(false, G.live.sc); if (why === 'late' && !c.guest && G.t - G.live.sentAt > 7 && (G.idle || 0) < 25) { G.live.sentAt = G.t; LIVE.hit('guest', 'low', 0); }
    }
    if (!c.redo) {
      if (G.combo >= 3) particles(c, '콤보 끊김', '#868e96', 0);
      if (!G.live) G.hearts--; G.lost++; G.combo = 0; G.missed.set(q.keys[0], q.item); G.missL.push({ en: q.answerEn, ko: q.answerKo });
      G.shake = 0.35; const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
    }
    sfx('bad');
    const ans = q.fb ? '틀린 줄: ' + esc(q.fb).replace(' → ', ' → <b>') + '</b>' : '정답: <b>' + esc(q.answerEn) + '</b>' + (q.answerKo ? ' <small>(' + esc(q.answerKo) + ')</small>' : '');
    const pq = (q.prompt && q.prompt.length < 44 && !q.fb) ? '<small class="tq">' + esc(q.prompt) + '</small> ' : '';
    toast((why === 'late' ? '늦었어요! ' : '아쉬워요! ') + pq + ans, 'miss');
    setTimeout(function () { say(q.answerEn); }, 250);
    for (let i = 0; i < 5; i++) pSteam(c);
    hud();
    if (G.hearts <= 0 && !G.ending) { G.fail = true; G.ending = 1.6; }
  }
  function wrong(c, why) {
    c.state = 'angry'; c.hold = 0.8;
    if (!c.redo) G.handled++;
    loseHeart(c, why);
    if (G.sel === c) { G.sel = null; renderPanel(); }
    if (!G.ending) autoSelLater(why === 'wrong' ? (G.live ? 1500 : 900) : 350);
  }
  function startStage(c) {
    c.q = c.stages[c.si]; c.txt = c.q.bub; c.bi = 0; c.used = []; c.strikes = 0; c.at = G.t; c.pat = c.patMax = stagePat(c.q, 1.5);
    banner('평론가 문제 ' + (c.si + 1) + '/' + c.stages.length);
  }
  function bossStep(c, ok, why) {
    const q = c.q;
    if (ok) { c.bossOK++; markDone(q); particles(c, '좋아요!', '#2b8a3e'); sfx('ding'); G.combo++; }
    else { c.bossBad++; if (why === 'late') fbShow(q, -1); loseHeart(c, why); }
    if (G.ending) { c.state = 'angry'; c.hold = 0.8; G.handled++; if (G.sel === c) { G.sel = null; renderPanel(); } return; }
    if (c.si < c.stages.length - 1) { c.si++; startStage(c); renderPanel(); if (G.sel === c) sayPrompt(c); return; }
    if (c.bossOK >= 1) { c.q.noMark = true; serve(c); }
    else { c.state = 'angry'; c.hold = 0.8; G.handled++; if (G.sel === c) { G.sel = null; renderPanel(); } autoSelLater(600); }
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }); }

  /* 입자 */
  function particles(c, txt, col, dy) {
    let up = dy || 0; G.parts.forEach(function (p) { if (p.type === 'text' && Math.abs(p.x - c.x) < 90 && p.max - p.life < 0.9) up += 30; });
    G.parts.push({ type: 'text', x: c.x, y: c.y - 190 * c.s - up, vy: -40, life: 1.3, max: 1.3, txt: txt, col: col, big: /^콤보/.test(txt) ? Math.min(14, 2 * (G.combo - 2)) : 0 });
  }
  function pHeart(c) { G.parts.push({ type: 'heart', x: c.x + (rnd() - 0.5) * 60, y: c.y - 150 * c.s, vx: (rnd() - 0.5) * 60, vy: -60 - rnd() * 60, life: 1.1, max: 1.1 }); }
  function confetti() {
    const W = L.W, cl = ['#ff6b6b', '#ffd43b', '#4dabf7', '#51cf66', '#f783ac', '#ffa94d'];
    for (let i = 0; i < 36; i++) G.parts.push({ type: 'conf', x: W * (0.1 + rnd() * 0.8), y: 40 + rnd() * 30, vx: (rnd() - 0.5) * 120, vy: -40 + rnd() * 80, g: 220, life: 1.6, max: 1.6, col: cl[i % 6], r: rnd() * 6 });
    sfx('gold'); G.shake = 0.2;
  }
  function pSteam(c) { G.parts.push({ type: 'steam', x: c.x + (rnd() - 0.5) * 70, y: c.y - 150 * c.s, vx: (rnd() - 0.5) * 50, vy: -40 - rnd() * 40, life: 0.9, max: 0.9 }); }

  /* 갱신 */
  function lateOne(c) {
    if (c.seat < 0) { const qi = G.queue.indexOf(c); if (qi >= 0) G.queue.splice(qi, 1); c.state = 'angry'; c.hold = 0.01; wrongQueue(c); }
    else resolve(c, false, 'late');
  }
  function update(dt) {
    // 화면을 한참 안 누르면 손님이 빨리 떠나요. 읽는 시간만큼은 기다려 줘요
    const idleTh = (G.sel && G.sel.q.extraT > 0 ? 10 : 8) + (G.sel ? readT(G.sel.q) : 0);
    if (G.idle > idleTh && !G.live) G.away = true;
    if (G.selT > 0) { G.selT -= dt; if (G.selT <= 0 && !G.sel && !G.ending) autoSel(); }
    G.t += dt; G.idle = (G.idle || 0) + dt; if (G.bell > 0) G.bell -= dt; if (G.shake > 0) G.shake -= dt;
    const d = G.d;
    if (G.live) { // 빈자리가 나면 곧 다음 손님. 친구 가게에서 온 손님이 먼저
      if (G.seats.indexOf(null) >= 0) { G.spawnT -= dt; if (G.spawnT <= 0) { G.spawned++; const by = G.live.guests.shift(); spawn(nextItem(), false, { guest: by }); G.spawnT = G.spawned < 3 ? 1.4 : 0.8; } }
    }
    else if (G.ending) { G.ending -= dt; if (G.ending <= 0) finish(); }
    else if (G.phase === 'main') {
      if (G.forks === undefined) G.forks = forkAt();
      if (G.forks.length && G.handled >= G.forks[0] && G.spawned < G.total - 3 && !G.sel && !G.ending && !G.fk) { G.forks.shift(); forkOpen(); return; }
      // 천천히 하는 학생도 한 판이 5분 안에 끝나게 해요. 3분이 지나고 손님이 열둘 넘게 왔거나, 지금 빠르기로 시간이 모자라면 문 닫을 시간
      if (!d.endless) {
        const left = d.boss ? 1 : 0, per = perGuest(), tight = G.handled >= 3 && G.hT + per * (busyN() + 1 + (d.boss ? d.boss.length : 0)) > SHUT;
        const end = tight ? G.spawned + left : G.t > 180 && G.spawned >= 12 ? G.spawned + 2 : G.total;
        if (G.total > end) { G.total = end; if (!G.shut) { G.shut = true; banner('곧 문 닫을 시간!'); } hud(); }
      }
      if (G.spawned < G.total) {
        G.spawnT -= dt * (G.away ? 5 : G.queue.length ? 0.5 : 1); // 세 자리가 차고 줄까지 섰으면 다음 손님은 천천히
        if (!waiting() && G.spawnT > 0.6) G.spawnT = 0.6;
        const regular = d.boss ? G.total - 1 : G.total;
        const busy = busyN();
        if (d.swarm && !G.swarmDone && busy <= 1 && (G.spawned >= Math.floor(regular * 0.5) || G.t > 95) && G.spawned < regular - 3) {
          G.swarmDone = true; banner('단체 손님이 몰려와요!'); sfx('gold');
          let rt = G.seats.reduce(function (n, c) { return n + (c && c.state === 'wait' ? readT(c.q) : 0); }, 0); // 셋이 한꺼번에 오니 뒤 손님은 앞 손님 읽는 시간만큼 더 기다려요
          for (let i = 0; i < 3; i++) { G.spawned++; const sc = spawn(nextItem(), false, { mul: 1.2 }); sc.patMax += rt; sc.pat = sc.patMax; rt += readT(sc.q); }
          G.spawnT = 5 + rt;
        } else if (G.spawnT <= 0 && G.queue.length < 4) {
          if (d.boss && G.spawned === G.total - 1) {
            if (!waiting()) { G.spawned++; banner('음식 평론가가 왔어요!'); sfx('gold'); spawn(nextItem(), false, { boss: bossStages() }); }
          } else {
            G.spawned++; const nc = spawn(nextItem(), false);
            const f = d.endless ? Math.min(1, G.served / 30) : G.spawned / G.total; G.spawnT = lerp(d.int[0], d.int[1], f) * (0.85 + rnd() * 0.3) * G.psp * (G.fk ? G.fk.sp : 1) + readT(nc.q);
          }
        }
      } else if (!active()) startRedo();
    } else if (G.phase === 'redo') {
      G.spawnT -= dt;
      const seated = G.seats.filter(Boolean).length + G.queue.length;
      if (G.redoList.length && G.t + perGuest() > LAST) G.redoList = [];
      if (G.redoList.length && G.spawnT <= 0 && seated < (G.t > 200 ? 1 : 3)) { spawn(G.redoList.shift(), true); G.redoN++; G.spawnT = 1.1; }
      else if (!G.redoList.length && !active()) { finish(); return; }
    }
    // 자리 채우기
    for (let i = 0; i < 3; i++) if (!G.seats[i] && G.queue.length) seat(G.queue.shift(), i);
    // 손님
    for (let k = G.custs.length - 1; k >= 0; k--) {
      const c = G.custs[k];
      if (c.state === 'wait') {
        c.pat -= dt * (c.seat >= 0 ? 1 : 0.55) * (G.away ? 14 : 1);
        if (c.pat <= 0 && !G.ending) lateOne(c);
      } else if (!c.out) {
        c.hold -= dt;
        if (c.hold <= 0) { c.out = true; c.outT = 1.4; if (c.seat >= 0 && G.seats[c.seat] === c) G.seats[c.seat] = null; c.seat = -1; }
      } else { c.outT -= dt; if (c.outT <= 0) G.custs.splice(k, 1); }
    }
    G.parts = G.parts.filter(function (p) { p.life -= dt; if (p.g) p.vy += p.g * dt; p.x += (p.vx || 0) * dt; p.y += p.vy * dt; return p.life > 0; });
    if (G.hop) { G.hop.t += dt; if (G.hop.t > 1.3) G.hop = null; }
    if (AUTO && !qs.has('nobot') && AUTOV !== 'idle') bot(dt);
    hud2 += dt; if (hud2 > 0.25) { hud2 = 0; hud(); }
  }
  let hud2 = 0;
  function wrongQueue(c) {
    // 줄 서다 지친 손님
    c.out = true; c.outT = 1.2; c.state = 'angry';
    if (!c.redo) { G.hearts--; G.lost++; G.handled++; G.combo = 0; G.missed.set(c.q.keys[0], c.q.item); G.missL.push({ en: c.q.answerEn, ko: c.q.answerKo }); G.shake = 0.35; const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); sfx('bad'); toast('손님이 기다리다 갔어요. 정답: <b>' + esc(c.q.answerEn) + '</b>', 'miss'); hud(); if (G.hearts <= 0 && !G.ending) { G.fail = true; G.ending = 1.6; } }
  }
  function startRedo() {
    if (G.fail || !G.missed.size || G.d.endless) { finish(); return; }
    if (G.t + perGuest() > LAST) { finish(); return; }
    G.phase = 'redo'; G.redoList = Array.from(G.missed.values()); G.redoN = 0; G.spawnT = 1.4;
    banner('단골손님이 다시 왔어요!'); hud();
  }
  function starsFor() {
    if (G.d.endless) return G.served >= 30 ? 3 : G.served >= 20 ? 2 : G.served >= 10 ? 1 : 0;
    return G.fail ? 0 : (G.lost === 0 ? 3 : G.lost <= Math.max(1, Math.floor(G.total0 / 10)) ? 2 : 1);
  }
  function finish() {
    if (!G || G.finished) return; G.finished = true;
    const stars = starsFor();
    const wasClear = allClear(G.g, G.u), old = medal(G.g, G.u);
    if (!S.p2[G.g][G.u]) S.p2[G.g][G.u] = new Array(NR).fill(0);
    if (!S.att[G.g][G.u]) S.att[G.g][G.u] = new Array(NR).fill(0);
    S.att[G.g][G.u][G.s - 1] = 1;
    FAILS[G.fkey] = G.fail ? (FAILS[G.fkey] || 0) + 1 : 0;
    S.p2[G.g][G.u][G.s - 1] = Math.max(S.p2[G.g][G.u][G.s - 1] || 0, stars);
    let rec = false;
    if (G.d.endless) { const bk = G.g + ':' + G.u + ':' + G.s; if (G.served > (S.best[bk] || 0)) { S.best[bk] = G.served; rec = G.served > 0; } }
    save();
    G.running = false;
    const nw = medal(G.g, G.u), m = mastered(G.g, G.u), st = stars_all();
    if (stars) { try { CL.round({ grade: G.g, unit: G.u, round: Math.max(1, Math.min(20, G.s)), stars: stars, done: st.filter(function (x) { return x > 0; }).length, starSum: st.reduce(function (x, y) { return x + y; }, 0), learned: m[0], total: m[1], redo: G.redoN }); } catch (e) { } }
    stopSay(); sfx(stars ? 'win' : 'lose');
    const r = $('#result');
    let h = '<h2>' + (G.d.endless ? G.served + '명 응대했어요!' : stars ? (stars === 3 ? '대성공! 손님이 모두 기뻐해요' : '영업 끝! 수고했어요') : '문을 닫았어요. 다시 도전해요!') + '</h2>';
    h += '<div class="bigstar">' + [1, 2, 3].map(function (n) { return '<span class="' + (n <= stars ? 'on' : 'off') + '" style="animation-delay:' + (0.25 * n) + 's">★</span>'; }).join('') + '</div>';
    h += '<div class="rline">코인 +' + G.earned + ' · 새로 익힌 표현 🌟 +' + G.newKeys + '</div>';
    h += '<div class="rline">이 단원 익힌 표현 🌟 ' + m[0] + '/' + m[1] + '</div>';
    if (G.d.endless) h += '<div class="rline">내 기록 ' + (S.best[G.g + ':' + G.u + ':' + G.s] || 0) + '명' + (rec ? ' · 새 기록!' : '') + '</div>';
    const dsR = designs(G.g), newIds = G.newCards.map(function (d) { return d.id; });
    if (G.newCards.length || cardCount(G.g) < dsR.length) {
      h += '<div class="rline cardnew">' + (G.newCards.length ? '새 친구 ' + G.newCards.slice(0, 3).map(function (d) { return esc(d.nm); }).join(', ') + (G.newCards.length > 3 ? ' 외 ' + (G.newCards.length - 3) + '명' : '') + ' · ' : '') + '도감 ' + cardCount(G.g) + '/' + dsR.length + (G.newCards.length || cardCount(G.g) === dsR.length ? '' : ' · 다음 친구는 누구?') + '</div>';
      h += '<div class="cstrip">' + dsR.map(function (d, i) { return '<canvas width="44" height="54" data-i="' + i + '" class="' + (S.cards[d.id] ? (newIds.indexOf(d.id) >= 0 ? 'cn' : 'co') : 'cl') + '"></canvas>'; }).join('') + '</div>';
    }
    const ng = nextGoal(); let canBuy = false;
    if (ng) { canBuy = S.coins >= ng.c; h += '<div class="rline goal">' + (canBuy ? '살 수 있어요! ' : '다음 목표 · ') + esc(ng.n) + ' <span class="gb"><i style="width:' + Math.min(100, Math.round(S.coins / ng.c * 100)) + '%"></i></span> 🪙 ' + Math.min(S.coins, ng.c) + '/' + ng.c + '</div>'; }
    if (nw > old) h += '<div class="rline">새 메달 ' + MEDAL[nw] + '</div>';
    if (!wasClear && allClear(G.g, G.u)) h += '<div class="rline">18판 완주! 끝없는 도전이 열렸어요</div>';
    if (G.redoN && !G.fail) h += '<div class="rline">다시 맞힌 손님 칭찬해요! 짝짝짝</div>';
    const seenM = {}, ml = G.missL.filter(function (x) { if (!x.en || seenM[x.en]) return false; seenM[x.en] = 1; return true; }).slice(0, 3);
    if (ml.length) h += '<div class="rv"><small>다시 볼 말</small>' + ml.map(function (x, i) { return '<button class="rvb" data-i="' + i + '">🔊 ' + esc(x.en) + (x.ko ? '<i>' + esc(x.ko) + '</i>' : '') + '</button>'; }).join('') + '</div>';
    h += '<div class="rbtns">';
    h += '<button class="big" id="rAgain">다시 하기</button>';
    const nx = G.s < 18 ? G.s + 1 : (G.s === 18 && allClear(G.g, G.u) ? 19 : (G.s === 19 ? 20 : 0));
    if ((stars || G.d.endless) && nx) h += '<button class="big" id="rNext" style="background:#2bb3a3">다음 판</button>';
    h += '<button class="chip' + (canBuy ? ' gold pulse' : '') + '" id="rShop">식당 꾸미기</button><button class="chip" id="rHome">판 고르기</button></div>';
    r.innerHTML = h;
    r.querySelectorAll('.cstrip canvas').forEach(function (cv, k) {
      const d = dsR[+cv.dataset.i], c = cv.getContext('2d'), has = !!S.cards[d.id]; c.save(); c.translate(22, 50); c.scale(0.22, 0.22);
      if (!has) c.filter = 'brightness(0) opacity(.3)';
      try { A.drawChar(c, d, A.SHIRTS[+cv.dataset.i % A.SHIRTS.length], has ? 'happy' : 'idle', 0.3, +cv.dataset.i); } catch (e) { } c.restore();
      if (cv.className === 'cn') cv.style.animationDelay = (0.5 + 0.35 * k % 1) + 's';
    });
    const g = G.g, u = G.u, s = G.s;
    r.querySelectorAll('.rvb').forEach(function (b) { b.onclick = function () { ac(); say(ml[+b.dataset.i].en, true); }; });
    $('#rAgain').onclick = function () { prepAsk(g, u, s); };
    if ($('#rNext')) $('#rNext').onclick = function () { prepAsk(g, u, nx); };
    $('#rShop').onclick = function () { show('shop'); };
    $('#rHome').onclick = function () { show('home'); };
    show('result');
    if (AUTO) { document.title = 'END ' + (stars ? 'win' : 'lose') + ' s' + s + ' stars' + stars + ' lost' + G.lost + ' late' + (G.lateN || 0) + ' served' + G.served + ' t' + Math.round(G.t) + ' coins' + G.earned; }
  }
  function stars_all() { return stars(G.g, G.u); }

  /* 자동 시험용 */
  function bot(dt) {
    G.bot -= dt; if (G.bot > 0) return;
    const c = G.sel; if (!c || c.state !== 'wait') { G.bot = 0.2; return; }
    const mid = AUTOV === 'mid';
    const acc = AUTOV === 'bad' ? 0.1 : parseFloat(qs.get('acc') || (mid ? 0.75 : 0.9));
    if (mid && G.botC !== c) { G.botC = c; G.bot = (c.q.type === 'build' ? 2.2 : 2.2 + 0.1 * Math.min(40, String(c.q.prompt).length)) * (0.8 + rnd() * 0.5) * PACE; return; }
    let ok = rnd() < acc;
    if (c.q.type === 'build') {
      ok = AUTOV === 'bad' ? ok : rnd() < 1 - (1 - acc) / Math.max(3, c.q.target.length);
      G.bot = (mid ? 0.9 + rnd() * 0.5 : 0.25 + rnd() * 0.2) * PACE;
      const want = c.q.target[c.bi];
      let idx = c.q.parts.findIndex(function (p, i) { return !c.used[i] && (ok ? p === want : p !== want); });
      if (idx < 0) idx = c.q.parts.findIndex(function (p, i) { return !c.used[i]; });
      tapPart(idx, null); return;
    }
    G.bot = (mid ? 0.5 : 0.9 + rnd() * 0.8) * PACE;
    const idx = c.q.opts.findIndex(function (o) { return o.ok === ok; });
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
  const TINT = ['', '', 'rgba(255,225,120,.10)', 'rgba(255,110,60,.14)', 'rgba(15,20,90,.30)', 'rgba(120,60,200,.20)'];
  function render(dt) {
    if (screen === 'home') { homeT += dt; drawIdle($('#hcv'), homeT, { K: 0.5, sp: 150, cs: 0.7, dy: 36, off: 1, mood: 'happy', dish: true, ct: 118 }); return; }
    if (screen === 'shop') { homeT += dt; drawIdle($('#scv'), homeT, { K: 0.68, sp: 140, cs: 1, dy: 30, off: 4, mood: 'idle', dish: true }); return; }
    if (screen !== 'play' || !G) return;
    layoutPlay();
    const c = L.c, W = L.W, H = L.H, CT = H - 118, sw = W / 3;
    c.save();
    if (G.shake > 0) c.translate((rnd() - 0.5) * 8, (rnd() - 0.5) * 6);
    c.clearRect(-10, -10, W + 20, H + 20);
    A.drawBack(c, W, H, G.t, S.own, G.g, unlocked());
    if (TINT[G.d.z]) { c.fillStyle = TINT[G.d.z]; c.fillRect(0, 0, W, CT); }
    if (G.d.fest) {
      const fc = ['#ff6b6b', '#ffd43b', '#4dabf7', '#51cf66', '#f783ac'];
      for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22, x = W * u, y = 30 + Math.sin(u * Math.PI * 3 + G.t * 2) * 5 + 12; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.lineTo(x, y + 18); c.closePath(); c.fillStyle = fc[i % 5]; c.fill(); c.lineWidth = 2; c.strokeStyle = A.OUT; c.stroke(); }
    }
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
      if (u.gold) { const gg = c.createRadialGradient(0, -90, 20, 0, -90, 120); gg.addColorStop(0, 'rgba(255,230,120,.55)'); gg.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = gg; c.fillRect(-120, -220, 240, 260); }
      if (u.state === 'angry') c.translate(Math.sin(G.t * 50) * 3, 0);
      A.drawChar(c, u.design, u.shirt, mood, G.t, u.ph);
      if (u.boss) { A.rr(c, -22, -182, 44, 14, 4); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.OUT; c.stroke(); A.circ(c, -16, -196, 13, '#fff', 3); A.circ(c, 0, -204, 15, '#fff', 3); A.circ(c, 16, -196, 13, '#fff', 3); A.rr(c, -22, -184, 44, 12, 4); c.fillStyle = '#fff'; c.fill(); }
      c.restore();
    });
    const dishes = [0, 1, 2].map(function (i) { const u = G.seats[i]; return u && u.state === 'happy' ? u.dish : null; });
    A.drawCounter(c, W, H, G.t, S.own, [0, 1, 2].map(function (i) { return (i + 0.5) * sw; }), dishes, G.bell, G.g);
    drawStaff(c, W, H, G.t);
    // 선택 표시
    if (G.sel && G.sel.seat >= 0) { c.beginPath(); c.ellipse((G.sel.seat + 0.5) * sw, CT + 8, 40 + Math.sin(G.t * 6) * 3, 9, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = '#ff7a59'; c.stroke(); }
    // 정전: 어둠 + 고른 손님 둘레만 밝게
    if (G.d.dark) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const cv = $('#cv'), K = L.K, dpr = cv.width / (cv.clientWidth || 1), sx = (G.sel && G.sel.seat >= 0 ? (G.sel.seat + 0.5) * sw : W / 2) * K * dpr, sy = (H - 110) * K * dpr, rr = 150 * K * dpr;
      const dg = c.createRadialGradient(sx, sy, rr * 0.35, sx, sy, rr * 1.5); dg.addColorStop(0, 'rgba(8,10,40,.35)'); dg.addColorStop(1, 'rgba(8,10,40,.8)');
      c.fillStyle = dg; c.fillRect(0, 0, cv.width, cv.height); c.restore();
    }
    // 막대·말풍선
    G.custs.forEach(function (u) {
      if (u.out || u.state !== 'wait') return;
      const fr = u.pat / u.patMax, by = u.y - 188 * u.s, bw = u.seat >= 0 ? 72 * Math.max(0.7, u.s) : 36;
      A.drawBar(c, u.x, by, bw, fr);
      if (u.guest) { c.font = '800 15px ' + A.FONT; c.textAlign = 'center'; const gw = c.measureText(u.guest + '네 손님 ×2').width + 14; A.rr(c, u.x - gw / 2, u.y - 34 * u.s, gw, 22, 11); c.fillStyle = '#1f8fff'; c.fill(); c.fillStyle = '#fff'; c.fillText(u.guest + '네 손님 ×2', u.x, u.y - 34 * u.s + 16); }
      if (u.vip || u.gold || u.boss || u.fk) { c.font = '18px ' + A.FONT; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(u.boss ? (u.si + 1) + '/' + u.stages.length : u.gold ? '✨' : u.vip ? '👑' : u.fk, u.x - bw / 2 - (u.boss ? 20 : 14), by + 7); }
      if (u.seat >= 0) {
        const txt = (G.hide && u.q.say) ? '♪ 🔊 ♪' : u.txt;
        A.drawBubble(c, txt, u.x, by - 5, Math.min(sw - 8, 220), by - 36, G.sel === u, W);
      }
    });
    // 입자
    G.parts.forEach(function (p) {
      const a = Math.max(0, Math.min(1, p.life / p.max * 1.5));
      c.globalAlpha = a;
      if (p.type === 'text') { const age = p.max - p.life, pop = age < 0.18 ? 1.5 - age / 0.18 * 0.5 : 1; c.font = '800 ' + Math.round((24 + (p.big || 0)) * pop) + 'px ' + A.FONT; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText(p.txt, p.x, p.y); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y); }
      else if (p.type === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.r + p.life * 6); c.fillStyle = p.col; c.fillRect(-5, -3, 10, 6); c.restore(); }
      else if (p.type === 'heart') { c.font = '22px ' + A.FONT; c.textAlign = 'center'; c.fillStyle = '#ff5c7a'; c.fillText('♥', p.x, p.y); }
      else { c.beginPath(); c.arc(p.x, p.y, 6 + (1 - a) * 8, 0, 7); c.fillStyle = 'rgba(255,90,90,.6)'; c.fill(); }
      c.globalAlpha = 1;
    });
    if (G.phase === 'main' && G.queue.length) { c.font = '800 13px ' + A.FONT; c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText('줄 ' + G.queue.length + '명', W - 8, H - 64); }
    c.restore();
  }
  function drawStaff(c, W, H, t) {
    const g = S.grade, a = [];
    if (S.up.helper > 0) a.push({ e: g === 4 ? '🐿️' : '🤖', l: S.up.helper });
    if (S.up.timer > 0) a.push({ e: g === 4 ? '⏳' : '🧭', l: S.up.timer });
    c.save();
    a.forEach(function (o, i) {
      let x = 36 + i * 52, y = H - 46 + Math.sin(t * 3 + i) * 2, tray = false;
      if (i === 0 && S.up.helper > 0 && G && G.hop) {
        const h = G.hop.t, tx = (G.hop.seat + 0.5) * (W / 3), u = h < 0.45 ? h / 0.45 : h < 0.75 ? 1 : 1 - (h - 0.75) / 0.55, e = u * u * (3 - 2 * u);
        x = x + (tx - x) * Math.max(0, Math.min(1, e)); y -= Math.abs(Math.sin(h * 9)) * 14 * (h < 1.3 ? 1 : 0); tray = h < 0.75;
      }
      c.font = '34px ' + A.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(o.e, x, y);
      if (tray) { c.font = '20px ' + A.FONT; c.fillText('🍽️', x + 4, y - 26); }
      c.font = '800 12px ' + A.FONT; c.fillStyle = '#fff'; c.fillText('●'.repeat(o.l), x, y + 24);
    });
    c.restore();
  }
  let last = 0;
  function step(dt) { try { if (G && G.running && screen === 'play' && !paused) update(dt); } catch (e) { if (AUTO) document.title = 'ERR ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]; (window.__errs = window.__errs || []).push(e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); } }
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    if (!AUTO) step(dt);
    try { render(dt); } catch (e) { if (AUTO) document.title = 'ERR ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]; }
    if (qs.has('dbg') && !/^ERR/.test(document.title)) document.title = 'T ' + (G ? G.t.toFixed(1) + ' sp' + G.spawned + ' h' + G.handled + ' ' + screen : 'noG');
    requestAnimationFrame(frame);
  }

  /* ---------- 일시정지 ---------- */
  let paused = false;
  function pause(v) { if (G && G.live && G.running) v = false; paused = v || forkOn; $('#pause').classList.toggle('hidden', !v); if (v) stopSay(); }
  $('#bPause').onclick = function () { pause(true); };
  $('#pGo').onclick = function () { pause(false); };
  $('#pHome').onclick = function () { forkOn = false; $('#fork').classList.add('hidden'); pause(false); if (G) G.running = false; stopSay(); show('home'); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && screen === 'play' && G && G.running && !AUTO) pause(true); });

  /* ---------- 반 대결 ---------- */
  function liveStop() { if (G) { G.running = false; } stopSay(); }
  window.LIVE_GAME = {
    id: 'td',
    quit: function () { forkOn = false; clearTimeout(forkT); $('#fork').classList.add('hidden'); prepClose(); liveStop(); pause(false); if (G) G.live = null; if (screen !== 'home') show('home'); },
    prep: function (o) { forkOn = false; paused = false; $('#fork').classList.add('hidden'); prepClose(); startShift(o.g, o.u, 1, 1, { sc: o.sc }); },
    go: function (o) { ac(); G.running = true; G.spawnT = 0; if (!o.late) { banner('영업 시작!'); sfx('door'); } },
    end: function () {
      if (!G || !G.live) return {}; liveStop(); save(); const seen = {};
      return { sc: G.live.sc, review: G.missL.slice().reverse().filter(function (x) { if (!x.en || seen[x.en]) return false; seen[x.en] = 1; return true; }).slice(0, 4).map(function (x) { return [x.en, x.ko]; }) };
    },
    hit: function (k, m) { if (k === 'guest' && G && G.live && G.running) { if (G.live.guests.length < 3) G.live.guests.push(m.by); sfx('gold'); LIVE.toast(m.by + '네 가게를 떠난 손님이 우리 가게로 와요', 1800); } },
    did: function (k, m) { if (k === 'guest' && !m.no) LIVE.toast('손님이 ' + m.to + '네 가게로 갔어요', 1800); },
    sfx: function (n) { const f = { tap: 'pick', count: 'pick', go: 'gold', got: 'coin', throw: 'door', splash: 'bad', up: 'coin', tick: 'pick', end: 'door', win: 'win', fin: 'win', invite: 'door' }[n]; if (f) sfx(f); }
  };

  /* ---------- 입력 ---------- */
  $('#cv').addEventListener('pointerdown', function (e) {
    if (!G || screen !== 'play' || paused) return; touch(); ac();
    const r = this.getBoundingClientRect(), x = (e.clientX - r.left) / L.K, y = (e.clientY - r.top) / L.K, sw = L.W / 3;
    const i = Math.max(0, Math.min(2, Math.floor(x / sw))), c = G.seats[i];
    if (c && c.state === 'wait' && y < L.H - 100) { sfx('pick'); setSel(c, true); }
  });
  document.addEventListener('keydown', function (e) {
    if (forkOn) { if (/^[1-2]$/.test(e.key)) forkPick(+e.key - 1); return; }
    if (prepGo) { if (/^[1-3]$/.test(e.key)) prepGo(+e.key - 1); else if (e.key === 'Escape') prepClose(); return; }
    if (screen !== 'play' || !G || paused) return; touch();
    if (/^[1-9]$/.test(e.key)) { const b = document.querySelectorAll('#opts .opt')[+e.key - 1]; if (b) b.click(); }
    else if (e.key === ' ') { e.preventDefault(); if (G.sel) say(G.sel.q.say); }
    else if (e.key === 'h' || e.key === 'H') { $('#hint').click(); }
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
    const g = S.grade, box = $('#shopList'); box.innerHTML = '';
    if (shopTab === 'cards') { renderCards(box); return; }
    if (shopTab === 'up') {
      ['timer', 'helper'].forEach(function (k) {
        const u = UP[k], lv = S.up[k], d = document.createElement('div'); d.className = 'item' + (lv >= 3 ? ' own' : '');
        d.innerHTML = '<div>' + u.n[g] + ' <span class="lv">' + '●'.repeat(lv) + '○'.repeat(3 - lv) + '</span><small>' + u.sub(Math.max(1, lv)) + (lv < 3 ? ' → ' + u.sub(lv + 1) : '') + '</small></div>';
        const b = document.createElement('button');
        if (lv >= 3) { b.textContent = '최고 단계'; b.disabled = true; }
        else { const cost = u.cost[lv]; b.textContent = '🪙 ' + cost; b.disabled = S.coins < cost; b.onclick = function () { if (S.coins < cost) return; S.coins -= cost; S.up[k]++; save(); sfx('win'); renderShop(); }; }
        d.appendChild(b); box.appendChild(d);
      });
      return;
    }
    const list = shopTab === 'decor' ? DECOR_T[g].concat(DECOR) : MENU_T[g].concat(MENUS);
    list.forEach(function (it) {
      const own = shopTab === 'decor' ? !!S.own[it.id] : !!S.menu[it.id];
      const d = document.createElement('div'); d.className = 'item' + (own ? ' own' : '');
      const sub = shopTab === 'menu' ? '코인이 1개 더 늘어요' : (it.p || '식당이 예뻐져요');
      d.innerHTML = '<div>' + it.n + '<small>' + sub + '</small></div>';
      const b = document.createElement('button');
      if (own) { b.textContent = '있어요 ✓'; b.disabled = true; }
      else { b.textContent = '🪙 ' + it.c; b.disabled = S.coins < it.c; b.onclick = function () { buy(it); }; }
      d.appendChild(b); box.appendChild(d);
    });
  }
  function renderCards(box) {
    const ds = designs(S.grade), done = ds.filter(function (d) { return S.cards[d.id]; }).length;
    const head = document.createElement('div'); head.className = 'cardhead'; head.textContent = (S.grade === 4 ? '동물 친구 도감' : '세계 여행자 도감') + ' ' + done + '/' + ds.length + (done === ds.length ? ' 완성!' : ''); box.appendChild(head);
    const grid = document.createElement('div'); grid.className = 'cards'; box.appendChild(grid);
    ds.forEach(function (d, i) {
      const el = document.createElement('div'), n = S.cards[d.id] || 0; el.className = 'cd' + (n ? '' : ' lock');
      const cv = document.createElement('canvas'); cv.width = 120; cv.height = 150; el.appendChild(cv);
      const nm = document.createElement('div'); nm.textContent = n ? d.nm : '???'; el.appendChild(nm);
      const ct = document.createElement('small'); ct.textContent = n ? n + '번 만남' : '아직 못 만났어요'; el.appendChild(ct);
      grid.appendChild(el);
      const c = cv.getContext('2d'); c.save(); c.translate(60, 140); c.scale(0.6, 0.6);
      if (!n) c.filter = 'brightness(0) opacity(.35)';
      A.drawChar(c, d, A.SHIRTS[i % A.SHIRTS.length], n ? 'happy' : 'idle', 0.3, i);
      c.restore();
    });
  }
  function buy(it) {
    if (S.coins < it.c) return;
    S.coins -= it.c; if (shopTab === 'decor') S.own[it.id] = 1; else S.menu[it.id] = 1;
    save(); sfx('win'); renderShop();
  }

  /* ---------- 시작 ---------- */
  syncSwitches();
  document.body.dataset.w = S.grade;
  show('home');
  try { CL.mount($('#clHost')); CL.ready(function (i) { if (i.grade && !qs.get('g') && screen === 'home') { S.grade = i.grade === 6 ? 6 : 4; save(); renderHome(); } });
    CL.back(function () { // 태블릿의 뒤로 가기는 한 화면씩 돌아가요
      if (prepGo) { prepClose(); return true; }
      if (screen === 'home') return false;
      if (screen === 'play') { pause($('#pause').classList.contains('hidden')); return true; }
      show('home'); return true;
    }); } catch (e) { }
  if (AUTO && !qs.has('ff')) setInterval(function () { step(0.05); }, 50);
  requestAnimationFrame(frame);
  if (qs.get('s')) {
    const sn = Math.max(1, Math.min(NR, parseInt(qs.get('s'), 10) || 1));
    setTimeout(function () { startShift(S.grade, S.unit, sn); const ff = parseFloat(qs.get('ff') || 0); for (let i = 0; i < ff * 20 && screen === 'play'; i++) step(0.05); }, 50);
  }
  if (qs.get('shop')) setTimeout(function () { if (qs.get('tab')) shopTab = qs.get('tab'); show('shop'); }, 50);
  function runSync(g, u, s) { startShift(g, u, s); let n = 0; while (screen === 'play' && n < 40000) { step(0.05); n++; } return document.title; }
  window.__TD = { S: function () { return S; }, G: function () { return G; }, RD: RD, run: runSync, stars: stars };
})();
