/* ==========================================================
   Guitar synth — plucked strings made with the Karplus-Strong
   algorithm (a burst of noise fed through a short, decaying
   delay line), plus a generated "cathedral" reverb.
   No audio files: every note is computed in the browser.
   ========================================================== */
window.GuitarSynth = (function () {
  const OPEN = [40, 45, 50, 55, 59, 64]; // MIDI notes: E2 A2 D3 G3 B3 E4 (low → high)
  const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

  let ctx = null;
  let master = null;
  let muted = localStorage.getItem("guitar-muted") === "1";
  const cache = new Map();
  const ringing = []; // current voice per string, so a new pluck damps the old one

  function init() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0.5;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 4500;

    const verb = ctx.createConvolver();
    verb.buffer = impulse(2.6, 2.8);
    const wet = ctx.createGain();
    wet.gain.value = 0.3;

    master.connect(tone);
    tone.connect(ctx.destination);
    tone.connect(verb);
    verb.connect(wet);
    wet.connect(ctx.destination);
  }

  /* decaying stereo noise = a big stone room */
  function impulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  /* one plucked note, computed once and cached */
  function noteBuffer(midi) {
    if (cache.has(midi)) return cache.get(midi);
    const sr = ctx.sampleRate;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const len = Math.floor(sr * 3);
    const N = Math.max(2, Math.round(sr / freq));
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    // excitation: noise, softened a little so it sounds like a finger, not a pick
    const ring = new Float32Array(N);
    let prev = 0;
    for (let i = 0; i < N; i++) {
      prev = prev * 0.45 + (Math.random() * 2 - 1) * 0.55;
      ring[i] = prev;
    }
    // higher strings loop faster, so give them a gentler decay per step
    const decay = 0.9935 + Math.min(1, (midi - 40) / 30) * 0.0045;
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const cur = ring[idx];
      ring[idx] = decay * 0.5 * (cur + ring[(idx + 1) % N]);
      out[i] = cur;
      idx = (idx + 1) % N;
    }
    const fade = Math.floor(sr * 0.08); // soft tail, no click at the end
    for (let i = 0; i < fade; i++) out[len - 1 - i] *= i / fade;

    cache.set(midi, buf);
    return buf;
  }

  /* string: 0 = low E ... 5 = high e; fret: 0-24 or "x" */
  function pluck(string, fret, delay = 0, velocity = 0.9) {
    if (fret === "x" || muted) return;
    init();
    if (!ctx) return;
    const t = ctx.currentTime + delay;

    const old = ringing[string];
    if (old) {
      old.gain.gain.setTargetAtTime(0, t, 0.015);
      old.src.stop(t + 0.1);
    }
    const src = ctx.createBufferSource();
    src.buffer = noteBuffer(OPEN[string] + fret);
    const gain = ctx.createGain();
    gain.gain.value = velocity;
    src.connect(gain).connect(master);
    src.start(t);
    ringing[string] = { src, gain };
  }

  /* down-strum: low string to high, a few ms apart */
  function strum(frets) {
    let k = 0;
    frets.forEach((f, s) => {
      if (f === "x") return;
      pluck(s, f, k * 0.024, 0.85 - k * 0.04);
      k++;
    });
  }

  function noteName(string, fret) {
    if (fret === "x") return "×";
    const midi = OPEN[string] + fret;
    return NAMES[midi % 12];
  }

  return {
    pluck,
    strum,
    noteName,
    unlock: init, // call from a click so the browser allows sound
    get muted() {
      return muted;
    },
    set muted(v) {
      muted = v;
      localStorage.setItem("guitar-muted", v ? "1" : "0");
    },
  };
})();
