// ===== 곡마다 다른 멜로디·반주를 브라우저에서 합성 =====
const MUSIC = (() => {
  let ctx = null, master = null, timer = null, playing = null;
  const PRESET = {
    fresh: { bpm: 124, minor: false, progs: [[1, 5, 6, 4], [4, 5, 3, 6], [1, 4, 6, 5]], lead: 'square', leadVol: .07, bass: 'triangle', swing: 0, kick: [0, 4, 8, 12], snare: [4, 12], hat: 'eighth', key: [0, 2, 5, 7] },
    crush: { bpm: 98, minor: true, progs: [[1, 6, 7, 1], [1, 4, 6, 5], [6, 7, 1, 1]], lead: 'sawtooth', leadVol: .055, bass: 'sawtooth', swing: 0, kick: [0, 3, 6, 10, 11], snare: [4, 12], hat: 'sixteenth', key: [9, 4, 2, 11] },
    cute: { bpm: 132, minor: false, progs: [[1, 6, 4, 5], [4, 1, 5, 6], [1, 3, 4, 5]], lead: 'square', leadVol: .065, bass: 'square', swing: 0, kick: [0, 8], snare: [4, 12], hat: 'eighth', key: [0, 7, 2, 5] },
    dreamy: { bpm: 84, minor: true, progs: [[1, 6, 3, 7], [6, 4, 1, 5], [1, 7, 6, 7]], lead: 'sine', leadVol: .11, bass: 'sine', swing: 0, kick: [0, 10], snare: [8], hat: 'quarter', key: [1, 6, 8, 3], pad: true },
    retro: { bpm: 116, minor: false, progs: [[2, 5, 1, 6], [4, 3, 2, 5], [1, 6, 2, 5]], lead: 'sawtooth', leadVol: .05, bass: 'square', swing: .1, kick: [0, 4, 8, 12], snare: [4, 12], hat: 'offbeat', key: [5, 0, 10, 3], funk: true },
    elegant: { bpm: 90, minor: true, progs: [[1, 4, 5, 1], [6, 4, 1, 5], [1, 6, 4, 5]], lead: 'triangle', leadVol: .12, bass: 'triangle', swing: 0, kick: [0, 8], snare: [12], hat: 'quarter', key: [2, 9, 4, 7], arp: true, pad: true }
  };
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
  const RHY = [ // 한 마디 8칸(8분음표), 1=음 시작
    [1, 0, 1, 0, 1, 1, 0, 0], [1, 1, 0, 1, 0, 1, 1, 0], [1, 0, 0, 1, 1, 0, 1, 0], [1, 0, 1, 1, 0, 0, 1, 0],
    [0, 1, 1, 0, 1, 0, 1, 1], [1, 0, 0, 0, 1, 0, 1, 0], [1, 1, 1, 0, 1, 0, 0, 0], [1, 0, 1, 0, 0, 1, 1, 1]
  ];
  function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

  // 곡 설계: 16마디 (벌스 8 + 후렴 8)
  function compose(song) {
    const P = PRESET[song.concept], r = rng(hash(song.title + song.concept));
    const scale = P.minor ? MIN : MAJ;
    const root = 57 + P.key[Math.floor(r() * P.key.length)]; // A3 근처
    const prog = P.progs[Math.floor(r() * P.progs.length)];
    const bpm = P.bpm + Math.floor(r() * 9) - 4;
    const deg = (d, oct = 0) => root + scale[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + oct);
    const chordOf = c => [c - 1, c + 1, c + 3]; // 0부터 센 음계 도수
    // 모티프 두 개(벌스·후렴) 만들고 변주
    const motif = (len, hi) => {
      const ry = RHY[Math.floor(r() * RHY.length)];
      let d = Math.floor(r() * 3) * 2 + (hi ? 4 : 0);
      return ry.map(on => { if (!on) return null; d += [-2, -1, 0, 1, 1, 2, -1, 3][Math.floor(r() * 8)]; d = Math.max(hi ? 4 : 0, Math.min(hi ? 13 : 10, d)); return d; });
    };
    const mA = motif(8, false), mB = motif(8, false), cA = motif(8, true), cB = motif(8, true);
    const bars = [];
    for (let b = 0; b < 16; b++) {
      const chorus = b >= 8;
      const ch = prog[b % 4];
      let mel = (chorus ? (b % 2 ? cB : cA) : (b % 2 ? mB : mA)).slice();
      // 화음에 맞게 끌어당기기 + 마디마다 약간 변주
      mel = mel.map((d, i) => { if (d == null) return null; const tones = chordOf(ch).map(x => x + (chorus ? 7 : 0)); if (i === 0 || r() < .35) { let best = tones[0]; tones.forEach(t => { if (Math.abs(t - d) < Math.abs(best - d)) best = t; }); return best; } return d; });
      if (b === 7 || b === 15) mel = mel.map((d, i) => i < 4 ? d : (i === 4 ? chordOf(ch)[0] + (chorus ? 7 : 0) : null));
      bars.push({ chord: ch, mel, chorus });
    }
    return { bpm, root, scale, bars, P, deg, chordOf, concept: song.concept, len: 16 * 4 * 60 / bpm };
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = .8;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  let noiseBuf = null;
  function noise() { if (noiseBuf) return noiseBuf; noiseBuf = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return noiseBuf; }
  function tone(type, f, t, dur, vol, out, opts = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(opts.slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (opts.atk || .01));
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    let node = o;
    if (opts.lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = opts.lp; o.connect(fl); node = fl; }
    node.connect(g); g.connect(out || master); o.start(t); o.stop(t + dur + .05);
  }
  function drum(kind, t, out) {
    if (kind === 'k') tone('sine', 140, t, .28, .9, out, { slide: 40 });
    else {
      const s = ctx.createBufferSource(); s.buffer = noise();
      const f = ctx.createBiquadFilter(); f.type = kind === 's' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 's' ? 1800 : 7000;
      const g = ctx.createGain(); const v = kind === 's' ? .35 : .09, d = kind === 's' ? .18 : .05;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      s.connect(f); f.connect(g); g.connect(out || master); s.start(t); s.stop(t + d + .02);
      if (kind === 's') tone('triangle', 220, t, .08, .15, out);
    }
  }
  function scheduleBar(C, b, t0, out) {
    const { P, bpm } = C, bar = C.bars[b], beat = 60 / bpm, step16 = beat / 4;
    const chordNotes = C.chordOf(bar.chord).map(d => C.deg(d));
    // 패드/화음
    if (P.pad) chordNotes.forEach(n => tone('sine', midiHz(n), t0, beat * 4, .05, out, { atk: .4 }));
    else chordNotes.forEach((n, i) => [0, 2].forEach(bt => tone('triangle', midiHz(n), t0 + bt * beat + (P.funk ? beat * .5 : 0), beat * .9, .035, out, { lp: 2200 })));
    if (P.arp) for (let i = 0; i < 8; i++) tone('triangle', midiHz(chordNotes[i % 3] + 12), t0 + i * beat / 2, beat * .45, .04, out);
    // 베이스
    const bn = C.deg(bar.chord - 1, -1) - 12;
    const bpat = P.funk ? [0, 3, 6, 8, 11, 14] : C.concept === 'crush' ? [0, 3, 6, 8, 10, 14] : [0, 6, 8, 14];
    bpat.forEach((s, i) => tone(P.bass, midiHz(bn + (P.funk && i % 2 ? 12 : 0)), t0 + s * step16, step16 * 2.6, .16, out, { lp: 900 }));
    // 드럼
    for (let s = 0; s < 16; s++) {
      const t = t0 + s * step16 + (P.swing && s % 2 ? step16 * P.swing : 0);
      if (P.kick.includes(s)) drum('k', t, out);
      if (P.snare.includes(s)) drum('s', t, out);
      const hat = P.hat === 'sixteenth' || (P.hat === 'eighth' && s % 2 === 0) || (P.hat === 'quarter' && s % 4 === 0) || (P.hat === 'offbeat' && s % 4 === 2);
      if (hat && (b > 0 || s > 0)) drum('h', t, out);
    }
    // 멜로디 (8분음표 칸)
    bar.mel.forEach((d, i) => {
      if (d == null) return;
      let len = 1; while (i + len < 8 && bar.mel[i + len] == null && len < 3) len++;
      const t = t0 + i * beat / 2, f = midiHz(C.deg(d) + 12);
      tone(P.lead, f, t, len * beat / 2 * .95, P.leadVol * (bar.chorus ? 1.25 : 1), out, { lp: P.lead === 'sawtooth' ? 3200 : 0 || undefined, atk: P.lead === 'sine' ? .05 : .01 });
      if (bar.chorus) tone('sine', f * 2, t, len * beat / 2 * .8, .02, out);
    });
  }
  function play(song, cb = {}) {
    stop();
    if (!ensure()) return null;
    const C = compose(song);
    const out = ctx.createGain(); out.gain.value = 1; out.connect(master);
    const start = ctx.currentTime + .12, barLen = 4 * 60 / C.bpm;
    let next = 0;
    const loops = cb.loops || 1;
    const total = 16 * loops;
    const tick = () => {
      while (next < total && start + next * barLen < ctx.currentTime + .6) { scheduleBar(C, next % 16, start + next * barLen, out); next++; }
    };
    tick(); timer = setInterval(tick, 80);
    playing = { C, start, barLen, total, out, cb, raf: 0 };
    const frame = () => {
      if (!playing) return;
      const el = ctx.currentTime - start;
      if (el >= 0) {
        const pos = el / barLen, bar = Math.floor(pos);
        if (bar >= total) { const f = cb.onEnd; stop(); if (f) f(); return; }
        if (cb.onFrame) cb.onFrame(bar % 16, pos - bar, bar);
      }
      playing.raf = requestAnimationFrame(frame);
    };
    playing.raf = requestAnimationFrame(frame);
    return { bpm: C.bpm, barLen, bars: total };
  }
  function stop() {
    if (timer) clearInterval(timer); timer = null;
    if (playing) { cancelAnimationFrame(playing.raf); try { playing.out.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => playing && playing.out && 0, 300); } catch (e) { } playing = null; }
  }
  function info(song) { const C = compose(song); return { bpm: C.bpm, len: C.len, minor: C.P.minor }; }
  return { play, stop, info, hash, rng };
})();
