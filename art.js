// ===== 순정만화풍 캐릭터 초상화 (SVG) =====
const ART = (() => {
  let uid = 0;
  const f1 = v => +v.toFixed(1);
  function hexToRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function rgbToHex(r) { return '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(hex, amt) { const c = hexToRgb(hex); return rgbToHex(c.map(v => amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)); }
  function star4(x, y, r, fill, op = 1) {
    const s = r * 0.2;
    return `<path d="M${x},${y - r} Q${x + s},${y - s} ${x + r},${y} Q${x + s},${y + s} ${x},${y + r} Q${x - s},${y + s} ${x - r},${y} Q${x - s},${y - s} ${x},${y - r}Z" fill="${fill}" opacity="${op}"/>`;
  }
  function star5(cx, cy, r, fill) {
    let p = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr) + ',' + f1(cy + Math.sin(a) * rr); }
    return `<path d="${p}Z" fill="${fill}" stroke="#fff" stroke-width=".8"/>`;
  }
  function heart(cx, cy, r, fill) {
    return `<path d="M${cx},${cy + r * .9} C${cx - r * 1.4},${cy - r * .1} ${cx - r * .7},${cy - r * 1.2} ${cx},${cy - r * .35} C${cx + r * .7},${cy - r * 1.2} ${cx + r * 1.4},${cy - r * .1} ${cx},${cy + r * .9}Z" fill="${fill}" stroke="#fff" stroke-width=".8"/>`;
  }
  const mir = s => `<g transform="translate(200,0) scale(-1,1)">${s}</g>`;
  // 꽃잎 모양으로 끝이 뾰족한 머리 가닥
  function lockD(rx, ry, tx, ty, w, bend) {
    const dx = tx - rx, dy = ty - ry, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const mx = (rx + tx) / 2 + nx * bend, my = (ry + ty) / 2 + ny * bend;
    const a = [rx + nx * w / 2, ry + ny * w / 2], b = [rx - nx * w / 2, ry - ny * w / 2];
    const c1 = [mx + nx * w * 0.42, my + ny * w * 0.42], c2 = [mx - nx * w * 0.42, my - ny * w * 0.42];
    return `M${f1(a[0])},${f1(a[1])} Q${f1(c1[0])},${f1(c1[1])} ${tx},${ty} Q${f1(c2[0])},${f1(c2[1])} ${f1(b[0])},${f1(b[1])}Z`;
  }
  function lockLine(rx, ry, tx, ty, bend, k) {
    const dx = tx - rx, dy = ty - ry, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const mx = (rx + tx) / 2 + nx * (bend + k), my = (ry + ty) / 2 + ny * (bend + k);
    const ex = rx + dx * 0.82, ey = ry + dy * 0.82;
    return `M${f1(rx + nx * k * 0.5)},${f1(ry + ny * k * 0.5)} Q${f1(mx)},${f1(my)} ${f1(ex)},${f1(ey)}`;
  }
  const BANGSETS = [
    [[70, 58, 56, 116, 18, 5], [78, 44, 66, 100, 24, 6], [91, 40, 84, 94, 24, 4], [104, 40, 100, 104, 22, 1], [116, 42, 120, 92, 24, -4], [128, 46, 138, 100, 22, -6], [130, 58, 146, 116, 18, -5]],
    [[70, 58, 58, 118, 18, 6], [80, 42, 70, 98, 26, 8], [96, 38, 92, 100, 26, 6], [112, 40, 112, 90, 22, 2], [124, 44, 130, 96, 22, -4], [130, 58, 144, 114, 18, -5]],
    [[70, 58, 56, 114, 18, 4], [76, 44, 72, 92, 22, 2], [88, 40, 86, 90, 22, 1], [100, 38, 100, 92, 22, 0], [112, 40, 114, 90, 22, -1], [124, 44, 128, 92, 22, -2], [130, 58, 144, 114, 18, -4]]
  ];
  function backHair(kind) {
    const L = [];
    if (kind === 'long' || kind === 'wavy') {
      const b = kind === 'wavy' ? 14 : 6;
      L.push([62, 90, 26, 214, 36, b], [68, 108, 44, 218, 32, -b], [76, 120, 62, 214, 26, b], [138, 90, 174, 214, 36, -b], [132, 108, 156, 218, 32, b], [124, 120, 138, 214, 26, -b]);
    } else if (kind === 'bob') {
      L.push([60, 90, 44, 166, 34, 4], [68, 106, 60, 162, 26, -4], [140, 90, 156, 166, 34, -4], [132, 106, 140, 162, 26, 4]);
    }
    return L;
  }
  // 0 긴생머리 1 트윈테일 2 포니테일 3 단발 4 웨이브 5 반묶음
  const STYLE_BACK = ['long', 'up', 'up', 'bob', 'wavy', 'long'];

  // 사용자가 준 캐릭터 그림 (fx, fy: 얼굴 중심 위치 %)
  const PHOTOS = [
    { src: 'img/m1.jpg', fx: 50, fy: 22 },
    { src: 'img/m2.jpg', fx: 49, fy: 22 },
    { src: 'img/m3.jpg', fx: 52, fy: 34 },
    { src: 'img/m4.jpg', fx: 52, fy: 37 }
  ];
  function photo(look, opt) {
    const P = PHOTOS[look.photo % PHOTOS.length], expr = opt.expr || 'normal';
    let ov = '';
    if (expr === 'shine' || expr === 'happy') ov = star4(26, 30, 10, '#fff') + star4(176, 50, 8, '#fff6b0') + star4(168, 18, 5, '#fff') + star4(34, 190, 6, '#fff');
    else if (expr === 'tired') ov = `<path d="M168,24 Q160,40 168,45 Q176,40 168,24Z" fill="#cdeeff" stroke="#6fb6e8" stroke-width="1.5"/><path d="M182,44 Q177,54 182,57 Q187,54 182,44Z" fill="#cdeeff" stroke="#6fb6e8" stroke-width="1.2"/>`;
    else if (expr === 'sad') ov = `<path d="M24,170 q8,-10 16,0 q8,-10 16,0" stroke="#7fb2ff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M150,26 l10,10 m0,-10 l-10,10" stroke="#7fb2ff" stroke-width="3" stroke-linecap="round"/>`;
    const filt = expr === 'tired' ? 'filter:saturate(.75) brightness(.96);' : expr === 'sad' ? 'filter:saturate(.6) hue-rotate(-8deg);' : '';
    return `<div class="pt ph ex-${expr}" style="--fx:${P.fx}%;--fy:${P.fy}%"><img src="${P.src}" alt="" loading="lazy" style="object-position:${P.fx}% ${Math.max(0, P.fy - 12)}%;${filt}">${ov ? `<svg viewBox="0 0 200 220" preserveAspectRatio="none">${ov}</svg>` : ''}</div>`;
  }
  function portrait(look, opt = {}) {
    if (look.photo != null) return photo(look, opt);
    const id = 'p' + (++uid);
    const expr = opt.expr || 'normal';
    const stage = !!opt.stage;
    const st = look.style, kind = STYLE_BACK[st];
    const hair = look.hair, hairD = shade(hair, -0.3), hairDD = shade(hair, -0.5), hairL = shade(hair, 0.5), line = shade(hair, -0.62);
    const skin = look.skin || '#fde4d6', skinS = shade(skin, -0.07), skinL = shade(skin, -0.3);
    const eye = look.eye, eyeD = shade(eye, -0.65), eyeM = shade(eye, -0.25), eyeL = shade(eye, 0.55);
    const lash = '#2a1426';
    const out = look.outfit, outD = shade(out, -0.28), outL = shade(out, 0.5);
    const acc = look.accColor || '#ff6fa3';
    const bg = opt.bg || '#ffd9ec';
    const H = `fill="url(#${id}h)" stroke="${line}" stroke-width=".9" stroke-linejoin="round"`;
    let s = `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" class="pt"><defs>
<linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="220"><stop offset="0" stop-color="${hairL}"/><stop offset=".2" stop-color="${hair}"/><stop offset=".55" stop-color="${hair}"/><stop offset="1" stop-color="${hairD}"/></linearGradient>
<linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eyeD}"/><stop offset=".38" stop-color="${eyeM}"/><stop offset=".7" stop-color="${eye}"/><stop offset="1" stop-color="${eyeL}"/></linearGradient>
<linearGradient id="${id}o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${outL}"/><stop offset=".55" stop-color="${out}"/><stop offset="1" stop-color="${outD}"/></linearGradient>
<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skinS}"/><stop offset=".25" stop-color="${skin}"/></linearGradient>
<radialGradient id="${id}b" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="${bg}"/><stop offset="1" stop-color="${shade(bg, -0.15)}"/></radialGradient>
<radialGradient id="${id}k" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7aa2" stop-opacity=".5"/><stop offset="1" stop-color="#ff7aa2" stop-opacity="0"/></radialGradient>
<clipPath id="${id}e"><path d="M66,104 C70,96 78,93 86,93 C92,93 96,97 97,102 C97,113 93,122 84,123 C75,123 68,117 66,108Z"/></clipPath>
</defs>`;
    if (opt.bg !== null) {
      s += `<rect width="200" height="220" fill="url(#${id}b)"/>`;
      s += `<g fill="#fff">${[18, 52, 148, 182].map((x, i) => `<path d="M100,-10 L${x - 7},230 L${x + 7},230Z" opacity="${.12 + i * .03}"/>`).join('')}</g>`;
      [[22, 40, 7], [178, 36, 10], [24, 132, 11], [178, 124, 6], [38, 192, 8], [166, 186, 9]].forEach(([x, y, r]) => s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="1.1" stroke-opacity=".85"/><circle cx="${f1(x - r * .35)}" cy="${f1(y - r * .35)}" r="${f1(r * .22)}" fill="#fff"/>`);
      [[14, 78, 8], [186, 82, 9], [160, 12, 5], [40, 12, 6], [12, 168, 5], [190, 158, 6]].forEach(([x, y, r]) => s += star4(x, y, r, '#fff', .95));
      if (stage) [[64, 14], [136, 16], [100, 6], [188, 106]].forEach(([x, y]) => s += star4(x, y, 6, '#fff5a8'));
    }
    const DOME = 'M48,132 C44,122 41,112 40,100 C38,58 54,20 100,20 C146,20 162,58 160,100 C159,112 156,122 152,132';
    if (kind !== 'up') {
      const bot = kind === 'bob' ? 158 : 206;
      s += `<path d="M52,110 L148,110 L150,${bot} L50,${bot}Z" fill="url(#${id}h)"/>`;
      backHair(kind).forEach(([a, b, c, d, w, k]) => s += `<path d="${lockD(a, b, c, d, w, k)}" ${H}/><path d="${lockLine(a, b, c, d, k, w * .12)}" stroke="${hairDD}" stroke-width=".8" fill="none" opacity=".6"/>`);
    }
    s += `<path d="${DOME} Z" fill="url(#${id}h)"/><path d="${DOME}" fill="none" stroke="${line}" stroke-width=".9"/>`;
    if (st === 2) {
      s += `<path d="${lockD(124, 40, 176, 214, 40, -26)}" ${H}/><path d="${lockD(128, 50, 162, 206, 24, -12)}" ${H}/>`;
      s += `<path d="${lockLine(124, 40, 176, 214, -26, 8)}" stroke="#fff" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/>`;
    }
    // 목·어깨
    s += `<path d="M92,140 C93,154 92,164 90,172 Q100,178 110,172 C108,164 107,154 108,140Z" fill="${skin}" stroke="${skinL}" stroke-width=".8"/>`;
    s += `<path d="M92,146 Q100,162 108,146 L108,154 Q100,166 92,154Z" fill="${skinS}"/>`;
    s += `<path d="M30,220 C36,196 60,182 90,172 Q100,178 110,172 C140,182 164,196 170,220Z" fill="${skin}" stroke="${skinL}" stroke-width=".8"/>`;
    s += `<path d="M76,184 Q86,187 95,182 M124,184 Q114,187 105,182" stroke="${skinL}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    if (stage) {
      s += `<path d="M42,220 C46,204 58,196 72,194 Q86,203 100,198 Q114,203 128,194 C142,196 154,204 158,220Z" fill="url(#${id}o)" stroke="${outD}" stroke-width="1"/>`;
      let fr = 'M72,195'; for (let i = 0; i < 8; i++) { const x = 72 + i * 7; fr += ` Q${x + 3.5},${203 + (i % 2) * 2} ${x + 7},${195 + (i === 3 || i === 4 ? 2 : 0)}`; }
      s += `<path d="${fr}" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/>`;
      s += `<path d="M91,162 Q100,167 109,162" stroke="${acc}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M100,166 L96.5,173 L100,179 L103.5,173Z" fill="#fff" stroke="${acc}" stroke-width="1"/>` + star4(100, 172.5, 2.4, acc);
      s += star4(80, 210, 3.5, '#fff') + star4(122, 212, 3, '#fff') + star4(140, 204, 2.5, '#fff5a8');
    } else {
      s += `<path d="M30,220 C36,200 56,188 74,184 Q100,198 126,184 C144,188 164,200 170,220Z" fill="url(#${id}o)" stroke="${outD}" stroke-width="1"/>`;
      s += `<path d="M74,184 Q100,198 126,184" stroke="${outL}" stroke-width="2.4" fill="none"/>`;
      s += `<path d="M100,196 C92,188 86,194 94,199 C88,204 94,208 100,200 C106,208 112,204 106,199 C114,194 108,188 100,196Z" fill="${acc}" stroke="${shade(acc, -0.3)}" stroke-width=".8"/><circle cx="100" cy="198" r="2.3" fill="${shade(acc, 0.3)}"/>`;
    }
    if (st === 1) {
      const t = `<path d="${lockD(76, 52, 24, 216, 34, 22)}" ${H}/><path d="${lockD(74, 62, 40, 206, 22, 10)}" ${H}/><path d="${lockLine(76, 52, 24, 216, 22, 10)}" stroke="#fff" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/><path d="${lockLine(76, 52, 24, 216, 22, -8)}" stroke="${hairDD}" stroke-width=".8" fill="none" opacity=".6"/>`;
      s += t + mir(t);
    }
    // 얼굴
    s += `<path d="M64,90 C64,62 80,46 100,46 C120,46 136,62 136,90 C136,108 133,120 126,132 C118,146 108,158 100,161 C92,158 82,146 74,132 C67,120 64,108 64,90Z" fill="url(#${id}f)" stroke="${skinL}" stroke-width=".9"/>`;
    const bo = expr === 'happy' || expr === 'shine' ? 1 : .75;
    s += `<ellipse cx="76" cy="129" rx="11" ry="6" fill="url(#${id}k)" opacity="${bo}"/><ellipse cx="124" cy="129" rx="11" ry="6" fill="url(#${id}k)" opacity="${bo}"/>`;
    const hatch = `<path d="M71,131 l2.6,-3.6 M75.6,132 l2.6,-3.6 M80.2,131 l2.6,-3.6" stroke="#f06d93" stroke-width=".7" opacity=".5"/>`;
    s += hatch + mir(hatch);
    const eyeOne = () => {
      let e = '';
      if (expr === 'happy') {
        e += `<path d="M65,110 C72,99 88,97 97,106" stroke="${lash}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
        e += `<path d="M66,108 L57,104 M68,104 L61,97" stroke="${lash}" stroke-width="1.6" stroke-linecap="round"/>`;
        e += `<path d="M72,95 C80,90 90,91 95,96" stroke="${skinL}" stroke-width=".8" fill="none"/>`;
        return e;
      }
      e += `<path d="M66,104 C70,96 78,93 86,93 C92,93 96,97 97,102 C97,113 93,122 84,123 C75,123 68,117 66,108Z" fill="#fff"/>`;
      e += `<g clip-path="url(#${id}e)">`;
      e += `<ellipse cx="83" cy="108" rx="11.5" ry="15.5" fill="url(#${id}i)"/>`;
      e += `<ellipse cx="83" cy="108" rx="11.5" ry="15.5" fill="none" stroke="${eyeD}" stroke-width="1.2"/>`;
      e += `<ellipse cx="83" cy="106" rx="6.5" ry="9" fill="${eyeD}" opacity=".9"/>`;
      e += `<ellipse cx="83" cy="110" rx="8.5" ry="11.5" fill="none" stroke="${eyeL}" stroke-width=".6" opacity=".6"/>`;
      e += `<path d="M73,116 Q83,126 93,116" stroke="${eyeL}" stroke-width="3" fill="none" opacity=".9"/>`;
      e += `<path d="M66,96 Q83,104 98,98 L98,88 L66,88Z" fill="${lash}" opacity=".28"/>`;
      if (expr === 'shine') e += star4(77, 101, 7.5, '#fff') + star4(90, 114, 3.5, '#fff') + `<circle cx="78" cy="117" r="1.5" fill="#fff"/><circle cx="91" cy="103" r="1.2" fill="#fff"/>`;
      else if (expr === 'sad') e += `<ellipse cx="77.5" cy="101" rx="5.5" ry="7" fill="#fff" transform="rotate(-20 77.5 101)"/><circle cx="90" cy="112" r="3.2" fill="#fff"/><circle cx="78" cy="117" r="1.8" fill="#fff"/><path d="M67,119 Q83,129 98,117" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/>`;
      else e += `<ellipse cx="77.5" cy="101" rx="5" ry="6.5" fill="#fff" transform="rotate(-20 77.5 101)"/><circle cx="90" cy="112" r="2.6" fill="#fff"/><circle cx="78.5" cy="117" r="1.4" fill="#fff"/><circle cx="91" cy="104" r="1" fill="#fff"/>`;
      e += `</g>`;
      if (expr === 'tired') {
        e += `<path d="M60,86 L100,86 L100,104 C90,99 76,99 62,104Z" fill="${skin}"/>`;
        e += `<path d="M62,104 C74,98 90,98 98,103" stroke="${lash}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
        e += `<path d="M63,103 L56,105" stroke="${lash}" stroke-width="1.5" stroke-linecap="round"/>`;
      } else {
        e += `<path d="M97.5,101 C95,95 91,92.5 86,92.5 C78,92.5 70,96 65,103 C62,106 59,107 55,106.5 C59,105 61,102 62,99 C67,91 77,88.5 86,88.8 C92,89 96,93 98.5,98Z" fill="${lash}"/>`;
        e += `<path d="M63,99 C58,96 54,94 50,94.5 C54,96 57,99 60,102Z M66,95 C62,90 59,87 55,85.5 C58,88 61,92 63,97Z M71,92 C69,87 67,84 64,82 C66,85 67,88 68,93Z" fill="${lash}"/>`;
        e += `<path d="M70,86.5 C78,82.5 90,83.5 96,88" stroke="${skinL}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
      }
      e += `<path d="M70,120 Q81,126 93,121" stroke="${lash}" stroke-width=".9" fill="none" opacity=".7"/><path d="M69,118.5 L65.5,121.5 M72.5,121.5 L70,125" stroke="${lash}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`;
      return e;
    };
    const one = eyeOne();
    s += one + mir(one);
    const brow = expr === 'sad' ? 'M68,80 Q82,77 95,71' : expr === 'tired' ? 'M68,79 Q82,75 95,77' : 'M67,78 Q80,70 95,73';
    const bw = `<path d="${brow}" stroke="${hairD}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".75"/>`;
    s += bw + mir(bw);
    s += `<path d="M101,132 Q102,135 99.5,136" stroke="${skinL}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    if (expr === 'happy' || expr === 'shine') s += `<path d="M95,145 Q100,152 105,145 Q100,146.5 95,145Z" fill="#e0567a" stroke="#b5405e" stroke-width=".7"/>`;
    else if (expr === 'sad') s += `<path d="M96.5,148 Q100,145.5 103.5,148" stroke="#c4546a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    else if (expr === 'tired') s += `<path d="M96.5,147 Q98.2,146 100,147 Q101.8,148 103.5,147" stroke="#c4546a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    else s += `<path d="M96.5,146 Q100,148.5 103.5,146" stroke="#c4546a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    if (expr === 'sad') s += `<path d="M69,128 Q65,137 69,140 Q73,137 69,128Z" fill="#cdeeff" stroke="#86c8f0" stroke-width=".8"/>`;
    if (expr === 'tired') s += `<path d="M138,72 Q133,82 138,85 Q143,82 138,72Z" fill="#cdeeff" stroke="#86c8f0" stroke-width=".8"/>`;
    const bob = kind === 'bob';
    const sl = bob ? [[64, 60, 58, 150, 18, 6], [70, 74, 68, 140, 10, 3]] : [[64, 60, 50, 196, 18, 10], [70, 74, 64, 176, 11, 5]];
    const sd = sl.map(([a, b, c, d, w, k]) => `<path d="${lockD(a, b, c, d, w, k)}" ${H}/>`).join('');
    s += sd + mir(sd);
    const set = BANGSETS[(look.bang || 0) % 3];
    const order = set.map((v, i) => [Math.abs(i - (set.length - 1) / 2), v]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    order.forEach(([a, b, c, d, w, k]) => { s += `<path d="${lockD(a, b, c, d, w, k)}" ${H}/><path d="${lockLine(a, b, c, d, k, w * .15)}" stroke="${hairDD}" stroke-width=".7" fill="none" opacity=".55"/>`; });
    s += `<path d="M52,108 C46,52 72,22 100,22 C128,22 154,52 148,108 C144,82 136,64 122,57 Q100,50 78,57 C64,64 56,82 52,108Z" fill="url(#${id}h)"/>`;
    for (let i = 0; i < 8; i++) { const t = (i + .5) / 8, x = 64 + t * 72, y = 50 - Math.sin(t * Math.PI) * 14; s += `<path d="${lockD(x, y - 3, x + (x - 100) * .06, y + 6, 3, 0)}" fill="#fff" opacity=".5"/>`; }
    s += `<path d="M78,30 Q100,24 122,30" stroke="#fff" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>`;
    if (st === 1) { const tie = `<ellipse cx="52" cy="62" rx="5" ry="7" fill="${acc}" stroke="${shade(acc, -0.35)}" stroke-width=".8" transform="rotate(-25 52 62)"/>` + heart(56, 50, 6.5, acc); s += tie + mir(tie); }
    if (st === 2) s += `<path d="M128,38 C122,28 130,22 136,30 C142,22 150,28 142,38Z" fill="${acc}" stroke="${shade(acc, -0.3)}" stroke-width=".8"/>`;
    const a = st === 5 ? 1 : look.acc;
    if (a === 1) {
      const rx = st === 5 ? 100 : 136, ry = st === 5 ? 22 : 40;
      s += `<path d="M${rx - 2},${ry} C${rx - 20},${ry - 18} ${rx - 30},${ry + 2} ${rx - 6},${ry + 7}Z" fill="${acc}" stroke="${shade(acc, -0.35)}" stroke-width="1"/><path d="M${rx + 2},${ry} C${rx + 20},${ry - 18} ${rx + 30},${ry + 2} ${rx + 6},${ry + 7}Z" fill="${acc}" stroke="${shade(acc, -0.35)}" stroke-width="1"/>`;
      s += `<path d="M${rx - 3},${ry + 5} L${rx - 12},${ry + 26} L${rx - 5},${ry + 22} L${rx - 2},${ry + 28}Z M${rx + 3},${ry + 5} L${rx + 12},${ry + 26} L${rx + 5},${ry + 22} L${rx + 2},${ry + 28}Z" fill="${shade(acc, -0.12)}"/><ellipse cx="${rx}" cy="${ry + 3}" rx="4.5" ry="5" fill="${shade(acc, 0.25)}" stroke="${shade(acc, -0.35)}" stroke-width="1"/>`;
      s += `<path d="M${rx - 18},${ry - 6} Q${rx - 12},${ry - 2} ${rx - 6},${ry + 2}" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>`;
    } else if (a === 2) s += star5(68, 54, 8, acc) + star4(78, 46, 3, '#fff');
    else if (a === 3) s += `<path d="M52,84 C54,40 78,26 100,26 C122,26 146,40 148,84" stroke="${acc}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56,68 C62,44 82,32 100,31" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>`;
    else if (a === 4) s += heart(136, 52, 7, acc) + heart(126, 44, 4, shade(acc, 0.3));
    s += `</svg>`;
    return s;
  }

  const HAIRS = ['#2b2235', '#5a3a2c', '#8a5236', '#e8c27a', '#f7e0a3', '#f5a9c8', '#c6a4f2', '#8fc0f0', '#e2557a', '#dfe3ee', '#4a5bb0', '#ff9e73', '#9ad9c8'];
  const EYES = ['#7a4a2b', '#3f6fe0', '#2aa198', '#9a52e0', '#e0417c', '#2f3f8f', '#d49a2a', '#4fb0e6', '#5bbf6a'];
  const SKINS = ['#fde9de', '#fde2d3', '#f8d6c3', '#fff0e8'];
  const OUTFITS = ['#ff9ec7', '#a8c8ff', '#c7a8ff', '#9fe3c6', '#ffd28a', '#ff8f9f', '#8fdcff', '#f7b0ff', '#ffffff'];
  const ACCS = ['#ff5f9e', '#ffcf3f', '#7d6bff', '#4fd1c5', '#ff7a5c', '#e83f6f'];
  function randomLook(rnd) {
    const p = a => a[Math.floor(rnd() * a.length)];
    return { hair: p(HAIRS), style: Math.floor(rnd() * 6), bang: Math.floor(rnd() * 3), eye: p(EYES), skin: p(SKINS), outfit: p(OUTFITS), acc: Math.floor(rnd() * 5), accColor: p(ACCS) };
  }
  return { portrait, randomLook, star4, shade, PHOTOS };
})();
