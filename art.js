/* 직접 그린 식당·손님·접시 (Canvas) */
(function () {
  'use strict';
  const OUT = '#5b3a29';
  const FONT = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fs(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw !== 0) { c.lineWidth = lw || 3; c.strokeStyle = OUT; c.stroke(); } }
  function circ(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, r, 0, 7); fs(c, fill, lw); }
  function ell(c, x, y, rx, ry, fill, rot, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); fs(c, fill, lw); }
  function line(c, x1, y1, x2, y2, col, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = lw || 3; c.strokeStyle = col || OUT; c.lineCap = 'round'; c.stroke(); }

  const DESIGNS = [
    { k: 'kid', skin: '#ffd9b3', hair: '#3b2a20', style: 'short' },
    { k: 'kid', skin: '#f1b98a', hair: '#222', style: 'pigtails' },
    { k: 'kid', skin: '#ffe0c4', hair: '#d9822b', style: 'bun' },
    { k: 'kid', skin: '#c98b5e', hair: '#1c1c1c', style: 'cap', cap: '#3a7bd5' },
    { k: 'kid', skin: '#ffd9b3', hair: '#f0f0f0', style: 'grandpa' },
    { k: 'kid', skin: '#e8b48a', hair: '#6b3a1f', style: 'long', bow: '#ff5c8a' },
    { k: 'kid', skin: '#ffd9b3', hair: '#2b2b6b', style: 'glasses' },
    { k: 'cat', fur: '#ffb25b' },
    { k: 'bear', fur: '#b9794a' },
    { k: 'bunny', fur: '#ffffff' },
    { k: 'dog', fur: '#e8d3b0', ear: '#8a5a33' },
    { k: 'panda', fur: '#ffffff' }
  ];
  const ANIMALS = [
    { k: 'cat', fur: '#ffb25b', id: 'a0', nm: '야옹이' }, { k: 'bear', fur: '#b9794a', id: 'a1', nm: '곰돌이' }, { k: 'bunny', fur: '#ffffff', id: 'a2', nm: '토순이' },
    { k: 'dog', fur: '#e8d3b0', ear: '#8a5a33', id: 'a3', nm: '멍멍이' }, { k: 'panda', fur: '#ffffff', id: 'a4', nm: '판다' }, { k: 'fox', fur: '#f08a3c', id: 'a5', nm: '여우' },
    { k: 'pig', fur: '#ffb3c7', id: 'a6', nm: '꿀꿀이' }, { k: 'frog', fur: '#7bd88f', id: 'a7', nm: '개굴이' }, { k: 'chick', fur: '#ffe066', id: 'a8', nm: '삐약이' },
    { k: 'penguin', fur: '#4a5568', id: 'a9', nm: '펭귄' }, { k: 'lion', fur: '#f2c14e', id: 'a10', nm: '사자' }, { k: 'cat', fur: '#9aa5b1', stripe: '#6b7785', id: 'a11', nm: '회색 냥이' }
  ];
  const TRAVELERS = [
    { k: 'kid', skin: '#ffd9b3', hair: '#3b2a20', style: 'short', acc: 'sunhat', id: 't0', nm: '파리 소피' },
    { k: 'kid', skin: '#f1b98a', hair: '#222', style: 'pigtails', acc: 'scarf', id: 't1', nm: '서울 지우' },
    { k: 'kid', skin: '#ffe0c4', hair: '#d9822b', style: 'bun', acc: 'goggles', id: 't2', nm: '시드니 에마' },
    { k: 'kid', skin: '#c98b5e', hair: '#1c1c1c', style: 'cap', cap: '#e8590c', acc: 'pack', id: 't3', nm: '리우 루카' },
    { k: 'kid', skin: '#ffd9b3', hair: '#f0f0f0', style: 'grandpa', acc: 'beanie', id: 't4', nm: '런던 올리' },
    { k: 'kid', skin: '#e8b48a', hair: '#6b3a1f', style: 'long', bow: '#ff5c8a', acc: 'flag', id: 't5', nm: '로마 마리아' },
    { k: 'kid', skin: '#ffd9b3', hair: '#2b2b6b', style: 'glasses', acc: 'headband', id: 't6', nm: '도쿄 하루' },
    { k: 'kid', skin: '#a9714b', hair: '#1c1c1c', style: 'short', acc: 'sunhat', id: 't7', nm: '카이로 라일라' },
    { k: 'kid', skin: '#f5cba7', hair: '#8b5a2b', style: 'pigtails', acc: 'beanie', id: 't8', nm: '토론토 노아' },
    { k: 'kid', skin: '#8d5a3b', hair: '#111', style: 'bun', acc: 'scarf', id: 't9', nm: '나이로비 케이' },
    { k: 'kid', skin: '#ffe0c4', hair: '#c0392b', style: 'long', bow: '#4dabf7', acc: 'goggles', id: 't10', nm: '더블린 핀' },
    { k: 'kid', skin: '#e3a97a', hair: '#2c2c2c', style: 'glasses', acc: 'pack', id: 't11', nm: '방콕 나나' }
  ];
  function designs(g) { return g === 6 ? TRAVELERS : ANIMALS; }
  const SHIRTS = ['#ff6b6b', '#4dabf7', '#51cf66', '#ffd43b', '#b197fc', '#ff922b', '#20c997', '#f783ac'];

  // 손님: 발 중앙이 (0,0), 머리 중심 (0,-130)
  function drawChar(c, d, shirt, mood, t, ph) {
    const hap = mood === 'happy', ang = mood === 'angry', wor = mood === 'worried';
    const skin = d.k === 'kid' ? d.skin : d.fur;
    const bob = hap ? -Math.abs(Math.sin(t * 9)) * 12 : Math.sin(t * 2 + ph) * 2;
    c.save(); c.translate(0, bob);
    // 몸
    rr(c, -32, -98, 64, 130, 22); fs(c, shirt);
    circ(c, 0, -62, 4, '#fff', 2); circ(c, 0, -46, 4, '#fff', 2);
    // 팔
    const sw = Math.sin(t * 3 + ph);
    [-1, 1].forEach(function (s) {
      if (hap) { line(c, s * 30, -80, s * 44, -118 + Math.sin(t * 12 + s) * 6, shirt, 12); circ(c, s * 44, -122 + Math.sin(t * 12 + s) * 6, 9, skin); }
      else { line(c, s * 30, -80, s * 42, -56 + sw * 2, shirt, 12); circ(c, s * 42, -50 + sw * 2, 9, skin); }
    });
    // 뒷머리/귀
    const hy = -130;
    if (d.k === 'kid') {
      if (d.style === 'pigtails') { circ(c, -46, -112, 13, d.hair); circ(c, 46, -112, 13, d.hair); circ(c, -38, -126, 4, '#ff5c8a', 2); circ(c, 38, -126, 4, '#ff5c8a', 2); }
      if (d.style === 'bun') circ(c, 0, -176, 15, d.hair);
      if (d.style === 'long') { rr(c, -44, -150, 88, 104, 30); fs(c, d.hair); }
    }
    if (d.k === 'cat' || d.k === 'fox') { [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(s * 34, -142); c.lineTo(s * 26, -178); c.lineTo(s * 8, -160); c.closePath(); fs(c, d.fur); c.beginPath(); c.moveTo(s * 28, -150); c.lineTo(s * 25, -168); c.lineTo(s * 15, -158); c.closePath(); fs(c, d.k === 'fox' ? '#4a2c1a' : '#ffb3c1', 0); }); }
    if (d.k === 'pig') { [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(s * 36, -150); c.lineTo(s * 30, -176); c.lineTo(s * 12, -162); c.closePath(); fs(c, d.fur); }); }
    if (d.k === 'frog') { [-1, 1].forEach(function (s) { circ(c, s * 22, -163, 14, d.fur); circ(c, s * 22, -165, 8, '#fff', 2); circ(c, s * 22, -165, 3.5, '#222', 0); }); }
    if (d.k === 'lion') { circ(c, 0, -130, 52, '#c98a3b'); [-1, 1].forEach(function (s) { circ(c, s * 28, -164, 12, d.fur); circ(c, s * 28, -164, 5, '#e2b48a', 0); }); }
    if (d.k === 'penguin') { [-1, 1].forEach(function (s) { ell(c, s * 38, -122, 8, 18, d.fur, s * 0.2); }); }
    if (d.k === 'bear') { [-1, 1].forEach(function (s) { circ(c, s * 29, -160, 13, d.fur); circ(c, s * 29, -160, 6, '#e2b48a', 0); }); }
    if (d.k === 'panda') { [-1, 1].forEach(function (s) { circ(c, s * 29, -160, 13, '#222'); }); }
    if (d.k === 'bunny') { [-1, 1].forEach(function (s) { ell(c, s * 16, -186, 10, 28, d.fur, s * 0.12); ell(c, s * 16, -184, 5, 20, '#ffb3c1', s * 0.12, 0); }); }
    if (d.k === 'dog') { [-1, 1].forEach(function (s) { ell(c, s * 37, -128, 12, 24, d.ear, s * 0.25); }); }
    // 머리
    circ(c, 0, hy, 36, skin);
    if (d.k === 'cat') { for (let i = -1; i <= 1; i++) line(c, i * 8, -164, i * 8 - i * 1, -154, d.stripe || '#e8872b', 3); }
    if (d.k === 'fox') ell(c, 0, -116, 22, 15, '#fff6e6', 0, 2);
    if (d.k === 'penguin') ell(c, 0, -128, 26, 22, '#fff', 0, 0);
    if (d.k === 'lion') ell(c, 0, -118, 18, 13, '#f0d5b0', 0, 2);
    if (d.k === 'bear' || d.k === 'dog') ell(c, 0, -118, 17, 13, d.k === 'bear' ? '#f0d5b0' : '#fff6e6', 0, 2);
    // 앞머리/모자
    if (d.k === 'kid') {
      if (d.style === 'cap') {
        c.beginPath(); c.arc(0, -132, 37, Math.PI, 0); c.closePath(); fs(c, d.cap);
        rr(c, -4, -140, 48, 10, 5); fs(c, '#2a5ca8');
      } else if (d.style === 'grandpa') {
        circ(c, -37, -124, 10, d.hair); circ(c, 37, -124, 10, d.hair);
      } else {
        c.beginPath(); c.moveTo(-37, -130); c.quadraticCurveTo(-22, -110, -6, -132); c.quadraticCurveTo(10, -116, 37, -130);
        c.arc(0, -130, 37, 0, Math.PI, true); c.closePath(); fs(c, d.hair);
        if (d.style === 'long') { circ(c, 30, -158, 5, d.bow); circ(c, 42, -150, 5, d.bow); circ(c, 36, -154, 3, '#fff', 0); }
      }
    }
    // 얼굴
    const ey = -133, ex = 14;
    const white = d.k === 'panda';
    if (d.k === 'panda') [-1, 1].forEach(function (s) { ell(c, s * ex, ey + 1, 10, 12, '#222', s * 0.35, 0); });
    const blink = ((t + ph * 3) % 4) < 0.12;
    [-1, 1].forEach(function (s) {
      if (hap) { c.beginPath(); c.arc(s * ex, ey + 3, 6, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3.5; c.strokeStyle = white ? '#fff' : OUT; c.lineCap = 'round'; c.stroke(); }
      else if (blink) line(c, s * ex - 5, ey, s * ex + 5, ey, white ? '#fff' : OUT, 3);
      else { circ(c, s * ex, ey, 5, white ? '#fff' : '#2a1a14', 0); circ(c, s * ex + 1.5, ey - 1.8, 1.8, white ? '#222' : '#fff', 0); }
      if (ang) line(c, s * ex - s * 8, ey - 14 + 0, s * ex + s * 6, ey - 8, OUT, 4);
      if (wor) line(c, s * ex + s * 8, ey - 15, s * ex - s * 5, ey - 10, OUT, 3);
    });
    if (d.k === 'kid' && (d.style === 'glasses' || d.style === 'grandpa')) {
      circ(c, -ex, ey, 11, 'rgba(180,220,255,.35)', 2.5); circ(c, ex, ey, 11, 'rgba(180,220,255,.35)', 2.5); line(c, -3, ey, 3, ey, OUT, 2.5);
    }
    if (hap || mood === 'idle') { ell(c, -26, ey + 12, 7, 4, 'rgba(255,120,130,.45)', 0, 0); ell(c, 26, ey + 12, 7, 4, 'rgba(255,120,130,.45)', 0, 0); }
    // 코/입
    if (d.k === 'cat' || d.k === 'bunny') { c.beginPath(); c.moveTo(-4, -124); c.lineTo(4, -124); c.lineTo(0, -119); c.closePath(); fs(c, '#ff8fa3', 2); }
    if (d.k === 'bear' || d.k === 'panda') ell(c, 0, -123, 5, 3.5, '#333', 0, 0);
    if (d.k === 'dog') ell(c, 0, -125, 7, 5, '#2a1a14', 0, 0);
    if (d.k === 'fox' || d.k === 'lion') ell(c, 0, -124, 5, 3.5, '#333', 0, 0);
    if (d.k === 'pig') { ell(c, 0, -121, 13, 9, '#ff9fb5', 0, 2.5); circ(c, -4, -121, 2, '#c2375a', 0); circ(c, 4, -121, 2, '#c2375a', 0); }
    if (d.k === 'chick' || d.k === 'penguin') { c.beginPath(); c.moveTo(-7, -123); c.lineTo(7, -123); c.lineTo(0, -114); c.closePath(); fs(c, '#ff9f1c', 2.5); }
    if (d.k === 'chick') { for (let i = -1; i <= 1; i++) line(c, i * 6, -166, i * 9, -178, '#e0a800', 3); }
    if (d.k === 'cat') { line(c, -22, -122, -40, -126, OUT, 2); line(c, -22, -118, -40, -116, OUT, 2); line(c, 22, -122, 40, -126, OUT, 2); line(c, 22, -118, 40, -116, OUT, 2); }
    const my = d.k === 'kid' ? -114 : -112;
    c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = OUT;
    if (hap) { c.beginPath(); c.arc(0, my - 4, 11, 0, Math.PI); c.closePath(); fs(c, '#d6336c', 3); ell(c, 0, my + 4, 6, 3.5, '#ff8fa3', 0, 0); }
    else if (ang) { c.beginPath(); c.arc(0, my + 8, 8, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (wor) { c.beginPath(); c.moveTo(-8, my + 3); c.quadraticCurveTo(-4, my - 2, 0, my + 3); c.quadraticCurveTo(4, my + 8, 8, my + 3); c.stroke(); circ(c, 38, -150 + Math.sin(t * 6) * 3, 4, '#74c0fc', 2); }
    else { c.beginPath(); c.arc(0, my - 2, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    if (d.k === 'dog' && hap) ell(c, 0, my + 8, 4, 6, '#ff6b81', 0, 2);
    if (d.k === 'kid' && d.style === 'grandpa') { ell(c, -7, -119, 8, 4, '#f4f4f4', 0.2, 2); ell(c, 7, -119, 8, 4, '#f4f4f4', -0.2, 2); }
    if (d.acc) {
      if (d.acc === 'sunhat') { ell(c, 0, -156, 50, 11, '#f4d58d', 0, 3); c.beginPath(); c.arc(0, -158, 28, Math.PI, 0); c.closePath(); fs(c, '#f4d58d'); rr(c, -28, -164, 56, 7, 3); fs(c, '#e8590c', 2); }
      else if (d.acc === 'beanie') { c.beginPath(); c.arc(0, -156, 35, Math.PI, 0); c.closePath(); fs(c, '#4dabf7'); rr(c, -36, -160, 72, 11, 4); fs(c, '#fff', 3); circ(c, 0, -192, 8, '#ff6b6b', 2.5); }
      else if (d.acc === 'headband') { rr(c, -37, -152, 74, 9, 4); fs(c, '#ff6b6b', 3); }
      else if (d.acc === 'goggles') { rr(c, -36, -158, 72, 8, 4); fs(c, '#845ef7', 2.5); circ(c, -14, -162, 10, '#a5d8ff', 3); circ(c, 14, -162, 10, '#a5d8ff', 3); }
      else if (d.acc === 'scarf') { rr(c, -30, -102, 60, 14, 7); fs(c, '#e03131', 3); rr(c, 8, -96, 14, 34, 5); fs(c, '#e03131', 3); }
      else if (d.acc === 'pack') { line(c, -22, -98, -26, -50, '#e8590c', 6); line(c, 22, -98, 26, -50, '#e8590c', 6); }
      else if (d.acc === 'flag') { line(c, 20, -84, 20, -108, OUT, 3); c.beginPath(); c.moveTo(20, -108); c.lineTo(36, -102); c.lineTo(20, -96); c.closePath(); fs(c, '#4dabf7', 2); }
    }
    c.restore();
  }

  // 접시
  function drawDish(c, id, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, 2, 26, 8, '#fff'); ell(c, 0, 0, 18, 5, '#e9ecef', 0, 0);
    if (id === 'toast') { rr(c, -12, -14, 24, 16, 5); fs(c, '#e8b46a', 2.5); rr(c, -8, -10, 16, 8, 3); fs(c, '#f6d79a', 0); }
    else if (id === 'soup') { ell(c, 0, -6, 15, 9, '#e8590c', 0, 3); ell(c, 0, -9, 11, 4, '#ffa94d', 0, 0); }
    else if (id === 'burger') { ell(c, 0, -14, 14, 7, '#e8b46a', 0, 2.5); rr(c, -15, -11, 30, 5, 2); fs(c, '#51cf66', 2); rr(c, -14, -7, 28, 6, 3); fs(c, '#7b3f1d', 2); ell(c, 0, -2, 14, 4, '#e8b46a', 0, 2.5); }
    else if (id === 'pasta') { ell(c, 0, -5, 16, 8, '#ffe066', 0, 2.5); circ(c, -5, -8, 4, '#e03131', 1.5); circ(c, 5, -9, 4, '#e03131', 1.5); circ(c, 0, -12, 3, '#51cf66', 1.5); }
    else if (id === 'pizza') { c.beginPath(); c.moveTo(-16, -2); c.lineTo(16, -2); c.lineTo(0, -26); c.closePath(); fs(c, '#ffd43b', 2.5); circ(c, -3, -9, 3, '#e03131', 1.5); circ(c, 4, -6, 3, '#e03131', 1.5); }
    else if (id === 'salad') { ell(c, 0, -6, 17, 9, '#69db7c', 0, 2.5); circ(c, -6, -10, 4, '#e03131', 1.5); circ(c, 6, -9, 3.5, '#ffd43b', 1.5); circ(c, 0, -13, 3, '#fff', 1.5); }
    else if (id === 'cake') { rr(c, -13, -16, 26, 16, 4); fs(c, '#ffc9de', 2.5); rr(c, -13, -20, 26, 7, 4); fs(c, '#fff', 2.5); circ(c, 0, -25, 4, '#e03131', 2); }
    else if (id === 'icecream') { c.beginPath(); c.moveTo(-8, -12); c.lineTo(8, -12); c.lineTo(0, 0); c.closePath(); fs(c, '#e8b46a', 2); circ(c, -5, -16, 7, '#ffc9de', 2.5); circ(c, 5, -16, 7, '#a5d8ff', 2.5); circ(c, 0, -22, 7, '#fff3bf', 2.5); }
    else if (id === 'tteok') { ell(c, 0, -5, 17, 9, '#e03131', 0, 2.5); [[-9, -9], [0, -11], [8, -8], [-3, -5]].forEach(function (p) { rr(c, p[0] - 7, p[1] - 3, 15, 6, 3); fs(c, '#ffe3c4', 2); }); }
    else if (id === 'gimbap') { [-10, 0, 10].forEach(function (dx, i) { circ(c, dx, -8 - (i === 1 ? 3 : 0), 8, '#2b2b2b', 2); circ(c, dx, -8 - (i === 1 ? 3 : 0), 5, '#fff', 0); circ(c, dx - 1, -9 - (i === 1 ? 3 : 0), 1.8, '#e8590c', 0); circ(c, dx + 2, -7 - (i === 1 ? 3 : 0), 1.8, '#51cf66', 0); }); }
    else if (id === 'odeng') { line(c, 0, 0, 0, -30, '#8a5a33', 3); [-24, -15, -6].forEach(function (y, i) { rr(c, -7, y - 4, 14, 9, 4); fs(c, ['#ffe3c4', '#ffc9a8', '#ffe3c4'][i], 2); }); }
    else if (id === 'taiyaki') { ell(c, -2, -8, 15, 9, '#d9962b', 0, 2.5); c.beginPath(); c.moveTo(11, -8); c.lineTo(20, -15); c.lineTo(20, -2); c.closePath(); fs(c, '#d9962b', 2.5); circ(c, -9, -10, 2, '#222', 0); line(c, -2, -14, -2, -3, '#a8741d', 1.5); }
    else if (id === 'taco') { c.beginPath(); c.arc(0, -2, 17, Math.PI, 0); c.closePath(); fs(c, '#ffd43b', 2.5); ell(c, -5, -12, 5, 3, '#51cf66', 0, 1.5); ell(c, 5, -12, 5, 3, '#e03131', 0, 1.5); ell(c, 0, -14, 5, 3, '#51cf66', 0, 1.5); }
    else if (id === 'ramen') { ell(c, 0, -6, 18, 9, '#f8f0e0', 0, 3); ell(c, 0, -9, 13, 5, '#ffd8a8', 0, 0); circ(c, -5, -9, 4, '#fff', 1.5); circ(c, -5, -9, 1.8, '#ffa94d', 0); line(c, 4, -10, 11, -4, '#8a5a33', 2); line(c, 8, -11, 14, -5, '#8a5a33', 2); }
    else if (id === 'sushi') { rr(c, -15, -12, 30, 11, 5); fs(c, '#fff', 2.5); rr(c, -16, -17, 32, 8, 4); fs(c, '#ff8787', 2.5); line(c, -8, -17, -8, -9, '#fff', 1.5); line(c, 0, -17, 0, -9, '#fff', 1.5); line(c, 8, -17, 8, -9, '#fff', 1.5); }
    else if (id === 'crepe') { c.beginPath(); c.moveTo(-14, -2); c.lineTo(14, -2); c.lineTo(0, -26); c.closePath(); fs(c, '#f4d6a0', 2.5); circ(c, 0, -26, 5, '#fff', 2); circ(c, 0, -31, 3.5, '#e03131', 1.5); line(c, -6, -10, 4, -4, '#ffa94d', 2); }
    c.restore();
  }

  function drawBack(c, W, H, t, own, w, menu) {
    own = own || {}; const T = w === 6;
    const CT = H - 118;
    let g = c.createLinearGradient(0, 0, 0, CT);
    if (T) { g.addColorStop(0, '#1b2a4a'); g.addColorStop(1, '#3b5280'); } else { g.addColorStop(0, '#fff0cf'); g.addColorStop(1, '#ffd9ad'); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = T ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.22)';
    for (let x = 0; x < W; x += 56) c.fillRect(x, 0, 28, CT);
    if (!T) { c.fillStyle = 'rgba(190,120,70,.16)'; for (let i = 0; i < 6; i++) { const px = W * (0.06 + i * 0.17), py = CT - 100 + (i % 2) * 18; circ(c, px, py, 5, 'rgba(190,120,70,.16)', 0); [-7, -2.5, 2.5, 7].forEach(function (dx) { circ(c, px + dx, py - 8 - (Math.abs(dx) < 4 ? 3 : 0), 2.6, 'rgba(190,120,70,.16)', 0); }); } }
    // 아래 벽널
    c.fillStyle = T ? '#2c3e5e' : '#c58a5a'; c.fillRect(0, CT - 60, W, 60); c.fillStyle = T ? '#46618c' : '#d9a173'; c.fillRect(0, CT - 60, W, 8);
    // 차양
    const AW = T ? '#17a589' : '#40c9a2', AW2 = T ? '#ffd43b' : '#fff';
    for (let x = -10, i = 0; x < W + 40; x += 40, i++) { c.beginPath(); c.arc(x + 20, 26, 20, 0, Math.PI); c.lineTo(x, 26); c.closePath(); fs(c, i % 2 ? AW2 : AW, 2.5); }
    c.fillStyle = AW; c.fillRect(0, 0, W, 26); c.fillStyle = AW2;
    for (let x = 20; x < W; x += 80) c.fillRect(x, 0, 40, 26);
    c.fillStyle = OUT; c.fillRect(0, 24, W, 3);
    // 창문
    [W * 0.12, W * 0.88].forEach(function (wx) {
      rr(c, wx - 48, 62, 96, 90, 8); fs(c, T ? '#1d3a6b' : '#a5d8ff', 4);
      if (T) { circ(c, wx + 22, 82, 8, '#fff3bf', 0); [[-34, 140, 14, 34], [-18, 126, 16, 48], [0, 134, 14, 40], [16, 120, 14, 54], [30, 138, 14, 36]].forEach(function (b, bi) { c.fillStyle = '#0d1b36'; c.fillRect(wx + b[0] - 4, b[1] - 8 - (b[3] - 34), b[2], b[3] + 20); c.fillStyle = (bi + Math.floor(t * 0.5)) % 3 === 0 ? '#ffe066' : '#5c6f99'; c.fillRect(wx + b[0], b[1] - 14 - (b[3] - 34), 4, 4); c.fillRect(wx + b[0] + 6, b[1] - 2 - (b[3] - 34), 4, 4); }); line(c, wx, 62, wx, 152, OUT, 3); line(c, wx - 48, 107, wx + 48, 107, OUT, 3); }
      else { line(c, wx, 62, wx, 152, OUT, 3); line(c, wx - 48, 107, wx + 48, 107, OUT, 3);
      circ(c, wx + 18, 84, 9, '#fff3bf', 0); ell(c, wx - 20, 130, 14, 6, 'rgba(255,255,255,.85)', 0, 0); }
      // 창밖 움직임: 4학년 구름·새, 6학년 반짝 별·지나가는 비행기
      c.save(); rr(c, wx - 48, 62, 96, 90, 8); c.clip();
      if (T) {
        for (let i = 0; i < 8; i++) { c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + i * 1.9 + wx)); circ(c, wx - 40 + ((i * 37) % 80), 68 + ((i * 23) % 34), 1.7, '#fff', 0); }
        c.globalAlpha = 1; const px = wx - 70 + ((t * 20 + wx) % 190);
        ell(c, px, 100, 7, 2.4, '#e9ecef', 0, 0); line(c, px - 2, 100, px - 6, 95, '#e9ecef', 2); circ(c, px - 7, 100, 1.6, Math.sin(t * 8) > 0 ? '#ff6b6b' : '#7a1f1f', 0);
      } else {
        [0, 1].forEach(function (k) { const cx = wx - 80 + ((t * 14 + k * 85 + wx) % 190), cy = 76 + k * 16; ell(c, cx, cy, 12, 5, 'rgba(255,255,255,.95)', 0, 0); ell(c, cx - 6, cy - 3, 6, 4, 'rgba(255,255,255,.95)', 0, 0); ell(c, cx + 5, cy - 4, 7, 5, 'rgba(255,255,255,.95)', 0, 0); });
        const bx = wx - 70 + ((t * 26 + wx * 2) % 200), by = 92 + Math.sin(t * 3 + wx) * 5, fl = Math.sin(t * 14) * 3;
        c.beginPath(); c.moveTo(bx - 5, by + fl); c.quadraticCurveTo(bx, by - 4, bx + 5, by + fl); c.lineWidth = 2; c.strokeStyle = '#495057'; c.stroke();
      }
      c.restore();
      if (own.curtain) { [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(wx + s * 54, 60); c.quadraticCurveTo(wx + s * 30, 110, wx + s * 54, 158); c.lineTo(wx + s * 56, 158); c.lineTo(wx + s * 56, 60); c.closePath(); fs(c, '#f783ac', 3); }); }
    });
    // 메뉴판
    rr(c, W * 0.5 - 52, 52, 104, 70, 8); fs(c, T ? '#16324f' : '#2f4f3a', 4);
    c.font = '800 15px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = T ? '#ffd43b' : '#ffe08a'; c.fillText(T ? 'FOOD TRUCK' : '동물 분식집', W * 0.5, 66);
    if (menu && menu.length) { menu.slice(0, 6).forEach(function (id, i) { drawDish(c, id, W * 0.5 - 30 + (i % 3) * 30, 98 + (i >> 1 > 0 && i > 2 ? 18 : 0), 0.4); }); }
    else { line(c, W * 0.5 - 34, 86, W * 0.5 + 34, 86, '#fff', 3); line(c, W * 0.5 - 34, 100, W * 0.5 + 20, 100, '#fff', 3); line(c, W * 0.5 - 34, 113, W * 0.5 + 6, 113, '#fff', 3); }
    if (T) { const fc = ['#e03131', '#4dabf7', '#ffd43b', '#51cf66', '#f783ac', '#fff']; for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16, x = W * u, y = 34 + Math.sin(u * Math.PI) * 14; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x, y + 14); c.closePath(); fs(c, fc[i % 6], 1.8); } }
    if (own.lantern) { [W * 0.22, W * 0.78].forEach(function (lx) { line(c, lx, 27, lx, 52, OUT, 2); ell(c, lx, 68, 13, 17, '#ff6b6b', 0, 3); line(c, lx - 8, 68, lx + 8, 68, '#c92a2a', 2); rr(c, lx - 6, 50, 12, 5, 2); fs(c, '#ffd43b', 2); line(c, lx, 85, lx, 96, '#ffd43b', 3); }); }
    if (own.pawsign) { const px = W * 0.38, py = 100; circ(c, px, py, 24, '#fff', 4); circ(c, px, py + 5, 8, '#f08a3c', 0); [-9, -3, 3, 9].forEach(function (dx) { circ(c, px + dx, py - 7 - (Math.abs(dx) < 5 ? 3 : 0), 3.6, '#f08a3c', 0); }); }
    if (own.flags) { const fc = ['#e03131', '#4dabf7', '#ffd43b', '#51cf66', '#f783ac']; line(c, 0, 142, W, 132, OUT, 2); for (let i = 1; i < 18; i++) { const u = i / 18, x = W * u, y = 142 - 10 * u; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y - 1); c.lineTo(x, y + 16); c.closePath(); fs(c, fc[i % 5], 2); } }
    if (own.clock) { circ(c, W * 0.3, 90, 24, '#fff', 4); const a = t * 0.5; line(c, W * 0.3, 90, W * 0.3 + Math.cos(a) * 14, 90 + Math.sin(a) * 14, OUT, 3); line(c, W * 0.3, 90, W * 0.3 + Math.cos(a / 12) * 9, 90 + Math.sin(a / 12) * 9, OUT, 4); circ(c, W * 0.3, 90, 2.5, OUT, 0); }
    if (own.frames) { [[W * 0.7, 76], [W * 0.7 + 54, 96]].forEach(function (p, i) { rr(c, p[0] - 20, p[1] - 20, 40, 40, 4); fs(c, '#fff', 4); c.beginPath(); c.moveTo(p[0] - 16, p[1] + 14); c.lineTo(p[0] - 4, p[1] - 6); c.lineTo(p[0] + 4, p[1] + 6); c.lineTo(p[0] + 10, p[1] - 2); c.lineTo(p[0] + 16, p[1] + 14); c.closePath(); fs(c, i ? '#ffa94d' : '#69db7c', 0); }); }
    if (own.banner) { c.beginPath(); c.moveTo(0, 36); c.quadraticCurveTo(W / 2, 90, W, 36); c.lineWidth = 2.5; c.strokeStyle = OUT; c.stroke(); const cols = ['#ff6b6b', '#ffd43b', '#4dabf7', '#51cf66']; for (let i = 1; i < 14; i++) { const u = i / 14, x = W * u, y = 36 + 2 * u * (1 - u) * 54 * 1.0 + 0; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.lineTo(x, y + 18); c.closePath(); fs(c, cols[i % 4], 2); } }
    if (own.lamps) { for (let i = 0; i < 9; i++) { const x = W * (i + 0.5) / 9, sw = Math.sin(t * 1.6 + i) * 3; line(c, x, 27, x + sw, 46, OUT, 2); const gg = c.createRadialGradient(x + sw, 54, 2, x + sw, 54, 22); gg.addColorStop(0, 'rgba(255,240,150,.9)'); gg.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = gg; c.fillRect(x + sw - 22, 32, 44, 44); circ(c, x + sw, 54, 6, '#fff3a0', 2); } }
    if (own.neon) { const gl = 0.6 + 0.4 * Math.sin(t * 3); c.save(); c.shadowColor = '#ff4fa3'; c.shadowBlur = 18 * gl; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 24, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(W * 0.5 + 120 + Math.cos(a) * r, 92 + Math.sin(a) * r); } c.closePath(); c.lineWidth = 5; c.strokeStyle = '#ff4fa3'; c.stroke(); c.restore(); }
  }

  function drawCounter(c, W, H, t, own, seats, dishes, bellT, w) {
    own = own || {}; const T = w === 6;
    const CT = H - 118;
    // 앞면
    c.fillStyle = T ? '#33507a' : '#8f5a36'; c.fillRect(0, CT + 18, W, H - CT);
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < W; x += 44) c.fillRect(x, CT + 18, 3, H - CT);
    if (T) { c.fillStyle = '#ffd43b'; for (let x = 0; x < W; x += 60) c.fillRect(x + 8, CT + 30, 30, 5); }
    c.fillStyle = OUT; c.fillRect(0, CT + 18, W, 3);
    // 윗면
    c.fillStyle = T ? '#cfd8dc' : '#f0c48a'; c.fillRect(0, CT - 4, W, 24);
    if (own.globe) { const gx = W * 0.2; line(c, gx, CT - 2, gx, CT - 14, OUT, 3); rr(c, gx - 10, CT - 6, 20, 5, 2); fs(c, '#b8860b', 2); circ(c, gx, CT - 28, 15, '#4dabf7', 3); c.beginPath(); c.arc(gx, CT - 28, 15, 0, 7); c.save(); c.clip(); ell(c, gx - 4, CT - 32, 7, 5, '#51cf66', 0.4, 0); ell(c, gx + 7, CT - 24, 5, 7, '#51cf66', -0.3, 0); c.restore(); circ(c, gx, CT - 28, 15, null, 3); }
    if (own.checker) { for (let x = 0; x < W; x += 16) for (let r = 0; r < 2; r++) { c.fillStyle = ((x / 16 + r) % 2) ? '#ff6b6b' : '#fff'; c.fillRect(x, CT - 4 + r * 12, 16, 12); } }
    c.fillStyle = OUT; c.fillRect(0, CT - 6, W, 3);
    // 접시 자리
    seats.forEach(function (sx, i) { const d = dishes[i]; if (d) { drawDish(c, d.id, sx, CT + 6, 1.0 * (d.s || 1)); for (let k = 0; k < 3; k++) { const ph = (t * 1.1 + k / 3) % 1; c.globalAlpha = Math.min(1, (1 - ph) * 1.3); line(c, sx + (k - 1) * 9 + Math.sin(ph * 7 + k) * 3, CT - 6 - ph * 28, sx + (k - 1) * 9 + Math.sin(ph * 7 + k + 1) * 3, CT - 16 - ph * 28, '#fff', 4); } c.globalAlpha = 1; } else ell(c, sx, CT + 8, 22, 5, 'rgba(255,255,255,.35)', 0, 0); });
    // 장식
    if (own.plant) { rr(c, 14, CT - 26, 26, 24, 5); fs(c, '#d9480f', 3); [-1, 0, 1].forEach(function (s) { ell(c, 27 + s * 9, CT - 40 - (s === 0 ? 8 : 0), 7, 14, '#51cf66', s * 0.5, 2.5); }); }
    if (own.flowers) { const vx = W - 40; rr(c, vx - 10, CT - 28, 20, 26, 6); fs(c, '#74c0fc', 3); [-1, 0, 1].forEach(function (s, i) { line(c, vx, CT - 28, vx + s * 10, CT - 48, '#2f9e44', 2.5); circ(c, vx + s * 10, CT - 52, 6, ['#ff6b6b', '#ffd43b', '#f783ac'][i], 2.5); }); }
    if (own.jar) { const jx = 70; rr(c, jx - 13, CT - 32, 26, 30, 7); fs(c, 'rgba(255,255,255,.7)', 3); ['#ff6b6b', '#ffd43b', '#4dabf7', '#51cf66'].forEach(function (cl, i) { circ(c, jx - 6 + (i % 2) * 11, CT - 8 - (i >> 1) * 11, 5, cl, 1.5); }); rr(c, jx - 15, CT - 38, 30, 8, 4); fs(c, '#ff7a59', 3); }
    if (own.tank) { const tx = W - 110; rr(c, tx - 30, CT - 48, 60, 44, 6); fs(c, '#a5d8ff', 3.5); for (let i = 0; i < 2; i++) { const fx = tx + Math.sin(t * 1.3 + i * 2) * 14, fy = CT - 28 + i * 10; ell(c, fx, fy, 8, 5, i ? '#ffa94d' : '#ff6b6b', 0, 2); c.beginPath(); c.moveTo(fx - 8, fy); c.lineTo(fx - 14, fy - 4); c.lineTo(fx - 14, fy + 4); c.closePath(); fs(c, i ? '#ffa94d' : '#ff6b6b', 2); } ell(c, tx, CT - 7, 26, 3, '#e9c46a', 0, 0); }
    if (own.bell) { const bx = W * 0.5; const sw = bellT > 0 ? Math.sin(bellT * 40) * 0.5 : 0; c.save(); c.translate(bx, CT - 4); c.rotate(sw); c.beginPath(); c.arc(0, -14, 14, Math.PI, 0); c.lineTo(16, -2); c.lineTo(-16, -2); c.closePath(); fs(c, '#ffd43b', 3); circ(c, 0, -30, 4, '#ffd43b', 2.5); c.restore(); rr(c, bx - 18, CT - 4, 36, 6, 3); fs(c, '#b8860b', 2.5); }
  }

  function wrap(c, txt, maxW) {
    const words = String(txt).split(' '), lines = []; let cur = '';
    words.forEach(function (w) { const tst = cur ? cur + ' ' + w : w; if (c.measureText(tst).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tst; });
    if (cur) lines.push(cur); return lines;
  }
  // 말풍선: (cx, bottomY) 꼬리 끝
  function drawBubble(c, text, cx, tipY, maxW, maxH, sel, W) {
    let size = 17, lines;
    for (; size >= 11; size--) { c.font = '800 ' + size + 'px ' + FONT; lines = wrap(c, text, maxW - 16); if (lines.length * size * 1.22 + 14 <= maxH) break; }
    const bw = Math.min(maxW, Math.max.apply(null, lines.map(function (l) { return c.measureText(l).width; })) + 20), bh = lines.length * size * 1.22 + 14;
    let bx = cx - bw / 2; bx = Math.max(4, Math.min(W - bw - 4, bx));
    const by = tipY - 10 - bh;
    c.beginPath(); c.moveTo(cx - 8, by + bh - 1); c.lineTo(cx, tipY); c.lineTo(cx + 8, by + bh - 1); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = sel ? '#ff7a59' : OUT; c.stroke();
    rr(c, bx, by, bw, bh, 12); c.fillStyle = '#fff'; c.fill(); c.lineWidth = sel ? 4.5 : 3; c.strokeStyle = sel ? '#ff7a59' : OUT; c.stroke();
    c.beginPath(); c.moveTo(cx - 6, by + bh); c.lineTo(cx, tipY - 1); c.lineTo(cx + 6, by + bh); c.fillStyle = '#fff'; c.fill();
    c.fillStyle = '#3a2418'; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach(function (l, i) { c.fillText(l, bx + bw / 2, by + 7 + size * 0.61 + i * size * 1.22); });
  }
  function drawBar(c, x, y, w, frac) {
    frac = Math.max(0, Math.min(1, frac));
    rr(c, x - w / 2, y, w, 11, 5.5); c.fillStyle = '#fff'; c.fill();
    if (frac > 0) { rr(c, x - w / 2 + 1.5, y + 1.5, Math.max(8, (w - 3) * frac), 8, 4); c.fillStyle = frac > 0.5 ? '#51cf66' : frac > 0.25 ? '#ffd43b' : '#ff5252'; c.fill(); }
    rr(c, x - w / 2, y, w, 11, 5.5); c.lineWidth = 2.5; c.strokeStyle = OUT; c.stroke();
  }

  window.TD_ART = { DESIGNS: DESIGNS, ANIMALS: ANIMALS, TRAVELERS: TRAVELERS, designs: designs, SHIRTS: SHIRTS, drawChar: drawChar, drawDish: drawDish, drawBack: drawBack, drawCounter: drawCounter, drawBubble: drawBubble, drawBar: drawBar, rr: rr, circ: circ, FONT: FONT, OUT: OUT };
})();
