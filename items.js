/* 문제 만들기 (화면 없음). content.js 의 낱말·문장·묻고답하기만 사용. */
(function (root) {
  'use strict';
  const E = root.ENGR;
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

  // 그림(이모지)만으로 뜻이 잘 안 가려지는 낱말: 그림 고르기 판(D)과 그림 보기 자리에서 뺀다
  const DAMB = new Set(['great', 'good', 'afternoon', 'dinner', 'doll', 'read', 'reading', 'hairpin', 'sweater', 'farmer', 'cook',
    'runny nose', 'stomachache', 'headache', 'stairs', 'paper', 'upset', 'walk', 'drawing', 'bigger', 'heavier', 'stronger', 'cheap', 'easy', 'fun', 'okay', 'play']);
  const ALPHA = /^[A-Za-z]+$/;
  const VOW = 'aeiou', CON = 'bcdfghjklmnpqrstvwxyz';
  function tokensOf(en) { return en.split(' ').filter(Boolean); }
  function coreOf(t) { const m = /^([A-Za-z']*[A-Za-z])([^A-Za-z]*)$/.exec(t); return m ? [m[1], m[2]] : [t, '']; }
  function chunks(word) {
    const L = word.length, sz = L >= 9 ? 3 : 2, out = []; let i = 0;
    while (i < L) { let n = sz; if (L - i - n === 1) n = sz + 1; out.push(word.slice(i, i + n)); i += n; }
    return out;
  }
  // 이웃한 두 낱말을 바꿔요. 문장 부호와 맨 앞 대문자는 제자리에 둬서 생김새가 답을 알려 주지 않게 해요
  function swapAt(P, toks, j) {
    const t = toks.slice(), cut = function (x) { const m = /^(.*?)([.,!?]*)$/.exec(x); return [m[1], m[2]]; }, a = cut(t[j]), b = cut(t[j + 1]);
    let x = b[0], y = a[0];
    if (j === 0) { if (!/^I(['’]|$)/.test(y) && !P.names.has(y.toLowerCase())) y = y.charAt(0).toLowerCase() + y.slice(1); x = x.charAt(0).toUpperCase() + x.slice(1); }
    t[j] = x + a[1]; t[j + 1] = y + b[1];
    const s = t.join(' '), en = toks.join(' ');
    return norm(s) === norm(en) || P.sentSet.has(norm(s)) || E.alsoOK(en, s) ? null : s;
  }
  function swapBad(P, toks) {
    if (/,/.test(toks.slice(0, -1).join(' '))) return { ok: false };
    const idx = [];
    for (let i = 0; i < toks.length - 1; i++) idx.push(i);
    const order = idx.slice();
    for (let i = 0; i < order.length; i++) {
      const i0 = order[i];
      if (norm(toks[i0]) === norm(toks[i0 + 1])) continue;
      if (swapAt(P, toks, i0)) return { list: order, ok: true };
    }
    return { ok: false };
  }
  function build(grade) {
    const L = root.ENG_CONTENT['g' + grade];
    const units = [], allQA = [], allW = [], allS = [], allWE = [], allWords = [];
    const sentSet = new Set();
    L.forEach(function (u) {
      u.sentences.forEach(function (s) { sentSet.add(norm(s.en)); });
      u.qa.forEach(function (x) { sentSet.add(norm(x.q)); sentSet.add(norm(x.a)); });
    });
    const names = new Set(['i']);
    L.forEach(function (u) {
      u.words.forEach(function (w) { w.en.split(' ').forEach(function (x) { if (/^[A-Z]/.test(x)) names.add(coreOf(x)[0].toLowerCase()); }); });
      u.sentences.concat(u.qa.map(function (x) { return { en: x.q }; }), u.qa.map(function (x) { return { en: x.a }; })).forEach(function (s) { const tk0 = tokensOf(s.en); tk0.forEach(function (x, i) { if (i > 0 && !/[.?!]$/.test(tk0[i - 1]) && /^[A-Z]/.test(x)) names.add(coreOf(x)[0].toLowerCase()); }); });
    });
    const P0 = { sentSet: sentSet, names: names };
    L.forEach(function (u) {
      const un = { n: u.n, title: u.title, titleKo: u.titleKo, keys: new Set(), A: [], B: [], C: [], Cw: [], Cs: [], D: [], F: [], M: [], N: [], S: [], H: [], I: [], J: [], K: [], sents: u.sentences.map(function (s) { return s.en; }) };
      const sset = new Set(u.sentences.map(function (s) { return s.en; }));
      u.words.forEach(function (w) {
        const key = 'w:' + w.en; un.keys.add(key);
        const base = { unit: u.n, kind: 'w', en: w.en, ko: w.ko, emoji: w.emoji || '', keys: [key] };
        const it = Object.assign({ mode: 'C' }, base);
        un.C.push(it); un.Cw.push(it); allW.push(it);
        un.F.push(Object.assign({ mode: 'F' }, base)); allWords.push(it);
        if (w.emoji && !DAMB.has(w.en) && !E.vague(w.en)) { un.D.push(Object.assign({ mode: 'D' }, base)); allWE.push(it); }
        if (ALPHA.test(w.en) && w.en.length >= 3) {
          un.M.push(Object.assign({ mode: 'M' }, base));
          if (w.en.length >= 4) un.N.push(Object.assign({ mode: 'N' }, base));
          const okS = grade === 6 ? w.en.length >= 5 : w.en.length <= 7;
          if (okS) un.S.push(Object.assign({ mode: 'S' }, base));
        }
      });
      u.sentences.forEach(function (s) {
        const key = 's:' + s.en; un.keys.add(key);
        const base = { unit: u.n, kind: 's', en: s.en, ko: s.ko, emoji: '', keys: [key] };
        const it = Object.assign({ mode: 'C' }, base);
        un.C.push(it); allS.push(it);
        const tk = tokensOf(s.en);
        if (tk.length <= 5) un.Cs.push(it);
        if (tk.length >= 3 && tk.length <= 8) un.H.push(Object.assign({ mode: 'H' }, base));
        if (tk.length >= 3 && swapBad(P0, tk).ok) un.I.push(Object.assign({ mode: 'I' }, base));
        if (tk.length >= 3 && tk.some(function (t, i) { return i > 0 && /^[A-Za-z]{3,}$/.test(coreOf(t)[0]); })) un.K.push(Object.assign({ mode: 'K' }, base));
      });
      u.qa.forEach(function (x) {
        const key = 'q:' + x.q + '|' + x.a; un.keys.add(key);
        const keys = [key];
        if (sset.has(x.q)) keys.push('s:' + x.q);
        if (sset.has(x.a)) keys.push('s:' + x.a);
        const e = { unit: u.n, q: x.q, a: x.a, ko: x.ko, grp: group(x.q), yn: isYN(x.q), keys: keys };
        un.A.push(Object.assign({ mode: 'A' }, e));
        un.J.push(Object.assign({ mode: 'J' }, e));
        allQA.push(e);
      });
      units.push(un);
    });
    const byA = {};
    allQA.forEach(function (e) { (byA[norm(e.a)] = byA[norm(e.a)] || new Set()).add(e.grp); });
    units.forEach(function (un) {
      un.A.forEach(function (e) { if (byA[norm(e.a)].size === 1) un.B.push(Object.assign({}, e, { mode: 'B' })); });
    });
    return { grade: grade, units: units, allQA: allQA, allW: allW, allS: allS, allWE: allWE, allWords: allWords, sentSet: sentSet, names: names };
  }

  function candA(P, it) {
    return uniqBy(P.allQA.filter(function (e) {
      return e.grp !== it.grp && norm(e.a) !== norm(it.a) && !E.fits(it.q, e.a) && !(it.yn && e.yn) && !koOverlap(e.ko[1], it.ko[1]);
    }), function (e) { return norm(e.a); });
  }
  function candB(P, it) {
    return uniqBy(P.allQA.filter(function (e) {
      return e.grp !== it.grp && norm(e.q) !== norm(it.q) && !E.fits(e.q, it.a) && !(it.yn && e.yn) && !koOverlap(e.ko[0], it.ko[0]);
    }), function (e) { return norm(e.q); });
  }
  function candC(P, it) {
    const pool = it.kind === 'w' ? P.allW : P.allS;
    return uniqBy(pool.filter(function (e) {
      return norm(e.en) !== norm(it.en) && !koOverlap(e.ko, it.ko);
    }), function (e) { return norm(e.en); });
  }
  const COLORS = new Set(['yellow', 'red', 'blue', 'black']);
  function candD(P, it) {
    return uniqBy(P.allWE.filter(function (e) { return (!COLORS.has(it.en) || COLORS.has(e.en)) && e.emoji !== it.emoji && norm(e.en) !== norm(it.en) && !E.near(e.en, it.en) && !koOverlap(e.ko, it.ko); }), function (e) { return e.emoji; });
  }
  function candF(P, it) {
    return uniqBy(P.allW.filter(function (e) { return norm(e.en) !== norm(it.en) && e.ko !== it.ko && !koOverlap(e.ko, it.ko); }), function (e) { return e.ko; });
  }
  function letterOpts(ans, k, rnd) {
    const up = ans === ans.toUpperCase() && ans !== ans.toLowerCase(), la = ans.toLowerCase();
    const isV = VOW.indexOf(la) >= 0;
    let d = shuffle((isV ? VOW : CON).split('').filter(function (x) { return x !== la; }), rnd).slice(0, isV ? 2 : k - 1);
    if (d.length < k - 1) d = d.concat(shuffle((isV ? CON : VOW).split('').filter(function (x) { return x !== la; }), rnd).slice(0, k - 1 - d.length));
    return d.map(function (x) { return { t: up ? x.toUpperCase() : x, ok: false }; }).concat([{ t: ans, ok: true }]);
  }
  function shufDiff(arr, rnd) {
    let r = shuffle(arr, rnd);
    for (let i = 0; i < 12 && arr.length > 1 && r.join('|') === arr.join('|') && new Set(arr).size > 1; i++) r = shuffle(arr, rnd);
    return r;
  }
  function dispTok(P, tok0, idx) {
    const tok = tok0.replace(/[.,!?]+$/, '');
    const core = coreOf(tok)[0].toLowerCase();
    if (/^I(['’]|$)/.test(tok) || P.names.has(core)) return tok;
    if (!/^[A-Z]/.test(tok)) return tok;
    return tok.charAt(0).toLowerCase() + tok.slice(1);
  }
  function labelOf(it) { return (it.emoji ? it.emoji + ' ' : '') + it.ko; }
  // 문제 하나 만들기: k = 보기 개수
  function makeQ(P, it, k, rnd) {
    rnd = rnd || Math.random;
    let disp = null, tdisp = null, prompt, promptKo = '', say, opts, answerEn, answerKo = '', type = 'pick', target = null, parts = null, bub = null, big = false, extraT = 0, fb = '';
    const m = it.mode;
    if (m === 'A') {
      const d = pick(candA(P, it), k - 1, it.unit, rnd);
      prompt = it.q; promptKo = it.ko[0]; say = it.q; answerEn = it.a; answerKo = it.ko[1];
      opts = d.map(function (e) { return { t: e.a, ok: false }; });
      opts.push({ t: it.a, ok: true });
    } else if (m === 'B') {
      const d = pick(candB(P, it), k - 1, it.unit, rnd);
      prompt = it.a; promptKo = it.ko[1]; say = it.a; answerEn = it.q; answerKo = it.ko[0];
      opts = d.map(function (e) { return { t: e.q, ok: false }; });
      opts.push({ t: it.q, ok: true });
    } else if (m === 'C') {
      const d = pick(candC(P, it), k - 1, it.unit, rnd);
      prompt = it.ko; promptKo = ''; say = ''; answerEn = it.en; answerKo = it.ko;
      opts = d.map(function (e) { return { t: e.en, ok: false }; });
      opts.push({ t: it.en, ok: true });
    } else if (m === 'D') {
      const d = pick(candD(P, it), k - 1, it.unit, rnd);
      prompt = it.en; promptKo = it.ko; say = it.en; answerEn = it.en; answerKo = it.ko; big = true;
      opts = d.map(function (e) { return { t: e.emoji, ok: false }; });
      opts.push({ t: it.emoji, ok: true });
    } else if (m === 'F') {
      const d = pick(candF(P, it), k - 1, it.unit, rnd);
      prompt = it.en; promptKo = ''; say = it.en; answerEn = it.en; answerKo = it.ko;
      opts = d.map(function (e) { return { t: e.ko, ok: false }; });
      opts.push({ t: it.ko, ok: true });
    } else if (m === 'M' || m === 'N') {
      const ch = it.en.split(''), idx = m === 'M' ? 0 : 1 + Math.floor(rnd() * (ch.length - 2));
      const mask = ch.map(function (x, i) { return i === idx ? '_' : x; }).join(' ');
      prompt = (it.emoji || it.ko) + '   ' + mask; promptKo = it.ko; say = ''; answerEn = it.en; answerKo = it.ko; big = true;
      opts = letterOpts(ch[idx], k, rnd);
    } else if (m === 'S') {
      target = P.grade === 6 ? chunks(it.en) : it.en.split('');
      parts = shufDiff(target, rnd); type = 'build'; disp = parts.map(function (x) { return x.toLowerCase(); }); tdisp = target.map(function (x) { return x.toLowerCase(); });
      prompt = (it.emoji ? it.emoji + ' ' : '') + it.ko; say = it.en; answerEn = it.en; answerKo = it.ko;
      extraT = 1.3 * target.length; opts = [];
    } else if (m === 'H') {
      target = tokensOf(it.en); parts = shufDiff(target, rnd); type = 'build'; disp = parts.map(function (x) { return dispTok(P, x); }); tdisp = target.map(function (x) { return dispTok(P, x); });
      prompt = it.ko; say = it.en; answerEn = it.en; answerKo = it.ko;
      extraT = 2.2 * target.length; opts = [];
    } else if (m === 'I') {
      const tk = tokensOf(it.en); let bad = null;
      const ord = shuffle(tk.map(function (_, i) { return i; }).slice(0, tk.length - 1), rnd);
      for (let i = 0; i < ord.length && !bad; i++) {
        const j = ord[i]; if (norm(tk[j]) === norm(tk[j + 1])) continue;
        bad = swapAt(P, tk, j);
      }
      const others = shuffle(P.units[it.unit - 1].sents.filter(function (s) { return norm(s) !== norm(it.en); }), rnd).slice(0, k - 1);
      prompt = '틀린 주문서를 찾아요'; promptKo = ''; say = ''; answerEn = it.en; answerKo = it.ko; bub = '🧾 틀린 줄은?'; big = false;
      opts = others.map(function (s) { return { t: s, ok: false }; }); opts.push({ t: bad, ok: true });
      fb = bad + ' → ' + it.en; extraT = 4;
    } else if (m === 'J') {
      const wr = pick(uniqBy(P.allQA.filter(function (e) { return norm(e.q) !== norm(it.q) && norm(e.a) !== norm(it.a); }), function (e) { return norm(e.q); }), k - 1, it.unit, rnd);
      opts = wr.map(function (e) { const da = pick(candA(P, e), 1, e.unit, rnd)[0]; return { t: e.q + '\n' + da.a, ok: false }; });
      opts.push({ t: it.q + '\n' + it.a, ok: true });
      prompt = '자연스러운 대화를 골라요'; promptKo = ''; say = ''; answerEn = it.q + ' / ' + it.a; answerKo = it.ko[0] + ' / ' + it.ko[1]; bub = '💬 대화 고르기'; extraT = 4;
    } else if (m === 'K') {
      const tk = tokensOf(it.en), cands = [];
      tk.forEach(function (t, i) { if (/^[A-Za-z]{3,}$/.test(coreOf(t)[0])) cands.push(i); });
      const inS = new Set(tk.map(function (t) { return coreOf(t)[0].toLowerCase(); }));
      let bi = -1, cr = null, ans = '', d = [];
      // 문장 첫 낱말은 대문자라 오답이 달·요일 이름뿐이 되니 다른 낱말부터 비워요
      const co = shuffle(cands.filter(function (i) { return i > 0; }), rnd).concat(cands.filter(function (i) { return i === 0; }));
      for (let ci = 0; ci < co.length && d.length < k - 1; ci++) {
        bi = co[ci]; cr = coreOf(tk[bi]); ans = cr[0];
        const upper = ans[0] !== ans[0].toLowerCase();
        const pool = uniqBy(P.allWords.filter(function (e) {
          if (!ALPHA.test(e.en) || inS.has(e.en.toLowerCase()) || koOverlap(e.ko, it.ko)) return false;
          if ((e.en[0] !== e.en[0].toLowerCase()) !== upper) return false;
          const t2 = tk.slice(); t2[bi] = e.en + cr[1];
          return !P.sentSet.has(norm(t2.join(' ')));
        }), function (e) { return e.en.toLowerCase(); });
        // 글자 수가 비슷한 낱말로 골라 길이만 보고는 못 맞히게
        const near = pool.filter(function (e) { return Math.abs(e.en.length - ans.length) <= 1; });
        d = pick(near.length >= k + 1 ? near : pool, k - 1, it.unit, rnd);
        const sh = pool.filter(function (e) { return e.en.length <= ans.length && e.en.length >= ans.length - 2 && d.indexOf(e) < 0; });
        if (sh.length && d.length === k - 1 && d.every(function (e) { return e.en.length > ans.length; })) d[0] = sh[Math.floor(rnd() * sh.length)];
      }
      const mk = tk.slice(); mk[bi] = '____' + cr[1];
      prompt = mk.join(' '); promptKo = it.ko; say = ''; answerEn = it.en; answerKo = it.ko; extraT = 2;
      opts = d.map(function (e) { return { t: e.en, ok: false }; }); opts.push({ t: ans, ok: true });
    }
    return { mode: m, type: type, target: target, parts: parts, disp: disp, tdisp: tdisp, unit: it.unit, keys: it.keys, prompt: prompt, promptKo: promptKo, emoji: m === 'C' ? (it.emoji || '') : '', say: say, answerEn: answerEn, answerKo: answerKo, bub: bub || prompt, big: big, extraT: extraT, fb: fb, opts: type === 'build' ? [] : shuffle(opts, rnd), item: it };
  }

  const api = { build: build, makeQ: makeQ, norm: norm, group: group, isYN: isYN, koOverlap: koOverlap, candA: candA, candB: candB, candC: candC, shuffle: shuffle, chunks: chunks, tokensOf: tokensOf };
  root.TD_ITEMS = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
