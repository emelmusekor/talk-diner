/* 문제 만들기 (화면 없음). content.js 의 낱말·문장·묻고답하기만 사용. */
(function (root) {
  'use strict';
  function norm(s) {
    return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const STOP = new Set(['나는', '너는', '그것', '이것', '저는', '우리', '그는', '그녀', '있어', '이야', '해요', '합니', '응', '네', '나', '너', '내', '그', '이', '어디', '무엇']);
  function toks(ko) {
    return ko.replace(/[.,!?()~"'‘’“”·]/g, ' ').split(/\s+/).filter(Boolean).map(function (t) { return t.slice(0, 2); }).filter(function (t) { return !STOP.has(t); });
  }
  function koOverlap(a, b) {
    const tb = new Set(toks(b));
    return toks(a).some(function (t) { return tb.has(t); });
  }
  // 뜻이 서로 어울릴 수 있는 질문끼리 한 묶음
  const GROUPS = [
    [/^(how are you|how about you|are you (okay|happy|angry|sad))/, 'feel'],
    [/^nice to meet/, 'meet'],
    [/^(who is|what s this|what (do|does) (you|he|she) do)|doing/, 'who'],
    [/^is this your/, 'bag'],
    [/^where is my/, 'where'],
    [/^can you help/, 'help'],
    [/^can you/, 'can'],
    [/^let s/, 'lets'],
    [/^what day/, 'day'],
    [/^what time/, 'time'],
    [/^do you want some/, 'want'],
    [/how much/, 'much'],
    [/^what (grade|club)/, 'school'],
    [/^(what would you like|how s your)/, 'food'],
    [/^what s wrong/, 'ill'],
    [/^when is/, 'when'],
    [/^(what can we do|how about turning)/, 'eco'],
    [/^(do you know|would you like to try)/, 'know'],
    [/^how often/, 'often'],
    [/^why are/, 'why'],
    [/^(what are you going to do|where are you going)/, 'plan'],
    [/^which is/, 'comp'],
    [/^i m bigger/, 'door'],
    [/^(how can i get|where is the help desk)/, 'dir'],
    [/what do you think/, 'think']
  ];
  function group(q) {
    const s = norm(q);
    for (let i = 0; i < GROUPS.length; i++) if (GROUPS[i][0].test(s)) return GROUPS[i][1];
    return 'q:' + s;
  }
  function isYN(q) { return /^(are|is|do|does|can|would|will|let s)\b/.test(norm(q)); }

  function shuffle(a, rnd) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function uniqBy(list, fn) {
    const seen = new Set(), out = [];
    list.forEach(function (x) { const k = fn(x); if (!seen.has(k)) { seen.add(k); out.push(x); } });
    return out;
  }
  function pick(cands, k, unit, rnd) {
    let pool = shuffle(cands, rnd);
    const out = [];
    while (out.length < k && pool.length) {
      let i = 0;
      if (rnd() < 0.5) { const j = pool.findIndex(function (c) { return c.unit === unit; }); if (j >= 0) i = j; }
      out.push(pool[i]); pool.splice(i, 1);
    }
    return out;
  }

  function build(grade) {
    const L = root.ENG_CONTENT['g' + grade];
    const units = [], allQA = [], allW = [], allS = [];
    L.forEach(function (u) {
      const un = { n: u.n, title: u.title, titleKo: u.titleKo, keys: new Set(), A: [], B: [], C: [] };
      const sset = new Set(u.sentences.map(function (s) { return s.en; }));
      u.words.forEach(function (w) {
        const key = 'w:' + w.en; un.keys.add(key);
        const it = { mode: 'C', kind: 'w', unit: u.n, en: w.en, ko: w.ko, emoji: w.emoji || '', keys: [key] };
        un.C.push(it); allW.push(it);
      });
      u.sentences.forEach(function (s) {
        const key = 's:' + s.en; un.keys.add(key);
        const it = { mode: 'C', kind: 's', unit: u.n, en: s.en, ko: s.ko, emoji: '', keys: [key] };
        un.C.push(it); allS.push(it);
      });
      u.qa.forEach(function (x) {
        const key = 'q:' + x.q + '|' + x.a; un.keys.add(key);
        const keys = [key];
        if (sset.has(x.q)) keys.push('s:' + x.q);
        if (sset.has(x.a)) keys.push('s:' + x.a);
        const e = { unit: u.n, q: x.q, a: x.a, ko: x.ko, grp: group(x.q), yn: isYN(x.q), keys: keys };
        un.A.push(Object.assign({ mode: 'A' }, e));
        allQA.push(e);
      });
      units.push(un);
    });
    const byA = {};
    allQA.forEach(function (e) { (byA[norm(e.a)] = byA[norm(e.a)] || new Set()).add(e.grp); });
    units.forEach(function (un) {
      un.A.forEach(function (e) { if (byA[norm(e.a)].size === 1) un.B.push(Object.assign({}, e, { mode: 'B' })); });
    });
    return { grade: grade, units: units, allQA: allQA, allW: allW, allS: allS };
  }

  function candA(P, it) {
    return uniqBy(P.allQA.filter(function (e) {
      return e.grp !== it.grp && norm(e.a) !== norm(it.a) && !(it.yn && e.yn) && !koOverlap(e.ko[1], it.ko[1]);
    }), function (e) { return norm(e.a); });
  }
  function candB(P, it) {
    return uniqBy(P.allQA.filter(function (e) {
      return e.grp !== it.grp && norm(e.q) !== norm(it.q) && !(it.yn && e.yn) && !koOverlap(e.ko[0], it.ko[0]);
    }), function (e) { return norm(e.q); });
  }
  function candC(P, it) {
    const pool = it.kind === 'w' ? P.allW : P.allS;
    return uniqBy(pool.filter(function (e) {
      return norm(e.en) !== norm(it.en) && !koOverlap(e.ko, it.ko);
    }), function (e) { return norm(e.en); });
  }
  // 문제 하나 만들기: k = 보기 개수
  function makeQ(P, it, k, rnd) {
    rnd = rnd || Math.random;
    let prompt, promptKo = '', say, opts, answerEn, answerKo = '';
    if (it.mode === 'A') {
      const d = pick(candA(P, it), k - 1, it.unit, rnd);
      prompt = it.q; promptKo = it.ko[0]; say = it.q; answerEn = it.a; answerKo = it.ko[1];
      opts = d.map(function (e) { return { t: e.a, ok: false }; });
      opts.push({ t: it.a, ok: true });
    } else if (it.mode === 'B') {
      const d = pick(candB(P, it), k - 1, it.unit, rnd);
      prompt = it.a; promptKo = it.ko[1]; say = it.a; answerEn = it.q; answerKo = it.ko[0];
      opts = d.map(function (e) { return { t: e.q, ok: false }; });
      opts.push({ t: it.q, ok: true });
    } else {
      const d = pick(candC(P, it), k - 1, it.unit, rnd);
      prompt = it.ko; promptKo = ''; say = ''; answerEn = it.en; answerKo = it.ko;
      opts = d.map(function (e) { return { t: e.en, ok: false }; });
      opts.push({ t: it.en, ok: true });
    }
    return { mode: it.mode, unit: it.unit, keys: it.keys, prompt: prompt, promptKo: promptKo, emoji: it.emoji || '', say: say, answerEn: answerEn, answerKo: answerKo, opts: shuffle(opts, rnd), item: it };
  }

  const api = { build: build, makeQ: makeQ, norm: norm, group: group, isYN: isYN, koOverlap: koOverlap, candA: candA, candB: candB, candC: candC, shuffle: shuffle };
  root.TD_ITEMS = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
