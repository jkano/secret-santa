// Efectos y villancicos generados en el navegador con Web Audio, sin archivos.
// Las melodías son tradicionales, de dominio público.
(() => {
  let ctx, out, fx, mus, verb, timer = 0, on = false, song = null, queue = [];
  const NOTE = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
  const hz = n => { const [, k, o] = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[k] + (o - 4) * 12 - 9) / 12); };
  const CH = { C: 'C3 E3 G3', G: 'G2 B2 D3', F: 'F2 A2 C3', D: 'D3 F#3 A3', A: 'A2 C#3 E3', B: 'B2 Eb3 F#3', Em: 'E3 G3 B3', Bb: 'Bb2 D3 F3' };

  // n: nota:pulsos; ch: un acorde por compás; bar: pulsos por compás; up: pulsos antes del primer compás
  const SONGS = [
    { name: 'Jingle Bells', bpm: 184, bar: 4, up: 0, oct: 0,
      n: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4',
      ch: 'C C C C F C D G C C C C F C G C' },
    { name: 'We Wish You a Merry Christmas', bpm: 168, bar: 3, up: 1, oct: 0,
      n: 'D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 E5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 D5:1 B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:2 D5:1 G5:1 G5:1 G5:1 F#5:2 F#5:1 G5:1 F#5:1 E5:1 D5:2 A5:1 B5:1 A5:1 G5:1 D6:1 D5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:2',
      ch: 'G C A D B Em D G G D A D G D D G' },
    { name: 'Deck the Halls', bpm: 160, bar: 4, up: 0, oct: 0,
      n: 'C6:1.5 Bb5:.5 A5:1 G5:1 F5:1 G5:1 A5:1 F5:1 G5:.5 A5:.5 Bb5:.5 G5:.5 A5:1.5 G5:.5 F5:1 E5:1 F5:2 C6:1.5 Bb5:.5 A5:1 G5:1 F5:1 G5:1 A5:1 F5:1 G5:.5 A5:.5 Bb5:.5 G5:.5 A5:1.5 G5:.5 F5:1 E5:1 F5:2 G5:1.5 A5:.5 Bb5:1 G5:1 A5:1.5 Bb5:.5 C6:1 G5:1 A5:.5 B5:.5 C6:1 D6:.5 E6:.5 F6:1 E6:1 D6:1 C6:2 C6:1.5 Bb5:.5 A5:1 G5:1 F5:1 G5:1 A5:1 F5:1 D6:.5 D6:.5 D6:.5 D6:.5 C6:1.5 Bb5:.5 A5:1 G5:1 F5:2',
      ch: 'F F C F F F C F C F F C F F Bb F' },
    { name: 'Silent Night', bpm: 96, bar: 3, up: 0, oct: 0,
      n: 'G5:1.5 A5:.5 G5:1 E5:3 G5:1.5 A5:.5 G5:1 E5:3 D6:2 D6:1 B5:3 C6:2 C6:1 G5:3 A5:2 A5:1 C6:1.5 B5:.5 A5:1 G5:1.5 A5:.5 G5:1 E5:3 A5:2 A5:1 C6:1.5 B5:.5 A5:1 G5:1.5 A5:.5 G5:1 E5:3 D6:2 D6:1 F6:1.5 D6:.5 B5:1 C6:3 E6:3 C6:1 G5:1 E5:1 G5:1.5 F5:.5 D5:1 C5:3 C5:3',
      ch: 'C C C C G G C C F F C C F F C C G G C C C G C C' }
  ].map(s => ({ ...s, n: s.n.split(' ').map(x => { const [p, d] = x.split(':'); return [p, +d]; }), ch: s.ch.split(' ') }));

  function build(c) {
    ctx = c; out = c.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5;
    const top = c.createGain(); top.gain.value = 1.5; out.connect(top); top.connect(c.destination);
    const len = c.sampleRate * 1.8 | 0, b = c.createBuffer(2, len, c.sampleRate);
    for (const ch of [0, 1]) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    verb = c.createConvolver(); verb.buffer = b; const wet = c.createGain(); wet.gain.value = .22; verb.connect(wet); wet.connect(out);
    mus = c.createGain(); mus.gain.value = 0; mus.connect(out); mus.connect(verb);
    bus();
  }
  function bus() { fx?.disconnect(); fx = ctx.createGain(); fx.gain.value = .9; fx.connect(out); fx.connect(verb); }

  // Una nota: frecuencia, inicio, duración, volumen, timbre y deslizamiento opcional
  function tone(f, t, d, v = .2, { type = 'sine', to, hit = .005, bus: b = fx } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + hit); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(d, hit + .02));
    o.connect(g); g.connect(b); o.start(t); o.stop(t + d + .05);
  }
  let white;
  function noise(t, d, v = .2, { type = 'bandpass', f = 1000, to, q = 1, hit = .005, bus: b = fx } = {}) {
    if (!white || white.sampleRate !== ctx.sampleRate) { white = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const w = white.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = white; s.loop = true;
    l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + hit); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(d, hit + .02));
    s.connect(l); l.connect(g); g.connect(b); s.start(t, Math.random()); s.stop(t + d + .05);
  }
  const bell = (n, t, v = .18, b = fx, d = 1.1) => { const f = typeof n === 'string' ? hz(n) : n; tone(f, t, d, v, { bus: b }); tone(f * 2, t, d * .6, v * .35, { bus: b }); tone(f * 4.2, t, d * .22, v * .16, { bus: b }); };
  const whoosh = (t, d = .7, v = .28, up) => noise(t, d, v * 2.6, { f: up ? 300 : 1800, to: up ? 2400 : 350, q: 1.2, hit: d * .4 });
  const brass = (n, t, d, v = .13) => { const f = hz(n); tone(f, t, d, v, { type: 'sawtooth', hit: .03 }); tone(f * 1.004, t, d, v * .7, { type: 'triangle', hit: .03 }); };

  const FX = {
    tick: t => { tone(1500, t, .035, .16, { type: 'square', to: 700 }); },
    wheel: (t, times) => times.forEach(x => FX.tick(t + x)),
    ding: t => ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(n, t + i * .07, .17)),
    clunk: t => { tone(190, t, .16, .4, { to: 80 }); noise(t, .06, .25, { f: 1800 }); },
    rattle: t => { for (let i = 0; i < 6; i++) noise(t + i * .08, .07, .8, { f: 500 + i % 2 * 350, q: 1.6 }); },
    pop: t => { tone(320, t, .11, .42, { to: 1100 }); noise(t, .05, .25, { f: 2600 }); },
    rise: t => tone(380, t, .45, .13, { to: 1250, type: 'triangle', hit: .05 }),
    pluck: (t, i = 0) => bell(['C5', 'D5', 'E5', 'G5', 'A5'][i % 5].replace(/\d/, d => +d + (i / 5 | 0) % 3), t, .22, fx, .7),
    sneak: t => ['E4', 'F4', 'F#4', 'G4', 'G#4', 'A4'].forEach((n, i) => { tone(hz(n), t + i * .15, .1, .3, { type: 'triangle' }); noise(t + i * .15, .03, .08, { f: 300 }); }),
    grab: t => { tone(240, t, .22, .3, { to: 900, type: 'triangle' }); whoosh(t + .1, 1, .3); ['A4', 'E4', 'C5', 'A4', 'E5', 'C5', 'A5'].forEach((n, i) => tone(hz(n), t + .15 + i * .15, .1, .2, { type: 'triangle' })); },
    whoosh: t => { whoosh(t, .75, .3, 1); whoosh(t + .5, .8, .25); },
    land: t => { tone(170, t, .18, .4, { to: 70 }); bell('G5', t + .03, .13); bell('C6', t + .11, .15); },
    freeze: t => {
      for (let i = 0; i < 12; i++) bell(hz('C6') * 2 ** ([0, 4, 7, 11, 14, 19][i % 6] / 12) * (i > 5 ? 1.5 : 1), t + .3 + i * .07, .08, fx, .5);
      noise(t + .9, 1, .13, { f: 5000, to: 9000, q: 4, hit: .5 });
      for (let i = 0; i < 9; i++) noise(t + 1 + i * .1 + Math.random() * .05, .025, .28, { f: 3500 + Math.random() * 3000, q: 6 });
      tone(130, t + 2.1, .3, .45, { to: 60 }); bell('E7', t + 2.12, .12, fx, 1.4);
    },
    drum: t => { for (let i = 0; i < 26; i++) noise(t + i * .036, .05, .25 + i * .03, { f: 260, q: .7 }); },
    tada: t => { ['G4', 'C5', 'E5'].forEach(n => brass(n, t, .14)); ['C5', 'E5', 'G5', 'C6'].forEach(n => brass(n, t + .2, .95, .11)); noise(t + .2, 1.1, .12, { type: 'highpass', f: 6000 }); ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(n, t + .3 + i * .08, .1)); },
    win: t => { [['C5', 0], ['E5', .12], ['G5', .24], ['C6', .36]].forEach(([n, x]) => brass(n, t + x, x > .3 ? .6 : .13)); },
    fail: t => { ['Eb4', 'D4', 'C#4'].forEach((n, i) => brass(n, t + i * .32, .28, .15)); tone(hz('C4'), t + .96, .9, .17, { type: 'sawtooth', to: hz('B3') * .94, hit: .03 }); },
    soft: t => { bell('G5', t, .13); bell('E5', t + .16, .13); },
    beep: t => tone(880, t, .09, .2, { type: 'square' }),
    buzz: t => { tone(150, t, .55, .22, { type: 'sawtooth' }); tone(157, t, .55, .18, { type: 'square' }); },
    join: t => { bell('E6', t, .16); bell('A6', t + .13, .18); }
  };

  // Programa una canción completa a partir de t y devuelve cuándo termina.
  function perform(s, t) {
    const q = 60 / s.bpm; let x = t;
    for (const [p, d] of s.n) { bell(p, x, .2, mus, Math.max(.7, d * q * 1.3)); x += d * q; }
    s.ch.forEach((c, i) => {
      const [a, b2, c2] = CH[c].split(' ').map(hz), t0 = t + (s.up + i * s.bar) * q; if (t0 >= x - .01) return;
      tone(a, t0, q * 1.6, .2, { type: 'triangle', bus: mus });
      for (let k = 1; k < s.bar; k++) for (const f of [b2 * 2, c2 * 2]) tone(f, t0 + k * q, q * .8, .05, { type: 'triangle', bus: mus });
      if (s.bpm > 120) for (let k = 0; k < s.bar; k++) noise(t0 + k * q, .09, k ? .035 : .06, { type: 'highpass', f: 7000, bus: mus });
    });
    return x + .8;
  }
  function loop() {
    if (!on || ctx.state !== 'running') return;
    if (!song || ctx.currentTime > song - .4) {
      if (!queue.length) queue = SONGS.map((_, i) => i).sort(() => Math.random() - .5);
      song = perform(SONGS[queue.pop()], Math.max(ctx.currentTime + .1, song || 0) + (song ? .8 : 0));
    }
  }
  let old = [];
  window.Sound = {
    // Los navegadores exigen un toque o una tecla antes de dejar sonar algo.
    unlock() { try { if (!ctx) build(new (window.AudioContext || webkitAudioContext)()); if (ctx.state !== 'running') ctx.resume().then(() => this.change?.()); } catch {} },
    get ready() { return ctx?.state === 'running'; },
    play(n, ...a) { if (this.ready) FX[n](ctx.currentTime + .01, ...a); },
    at(s, n, ...a) { if (this.ready) FX[n](ctx.currentTime + .01 + s, ...a); },
    cut() { if (ctx) bus(); },
    music(want) {
      if (!ctx || want === on && (!want || timer)) return; on = want; const t = ctx.currentTime;
      mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(want ? .55 : 0, t, .35);
      clearInterval(timer); timer = 0;
      if (want) { timer = setInterval(loop, 300); loop(); }
      else { const m = mus; setTimeout(() => { if (on || mus !== m) return; m.disconnect(); mus = ctx.createGain(); mus.gain.value = 0; mus.connect(out); mus.connect(verb); song = null; }, 1800); }
    },
    _test: { SONGS, FX, build, perform, open: () => { mus.gain.value = .55; } }
  };
})();
