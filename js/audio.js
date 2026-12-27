// ============================================================
//  SOOTHING PROCEDURAL WEB AUDIO MUSIC & FOLEY ENGINE
//  Warm felt-piano + soft plucked acoustic arpeggios + pad
//  with generated convolution reverb, scene mood shifts,
//  gentle footsteps, chimes, tea clink, shutter, & fireworks!
// ============================================================

const MIDI_TO_HZ = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Dreamy, nostalgic progressions for each chapter
const PROGRESSIONS = {
  museum: {
    tempo: 66,
    chords: [
      [53, 60, 64, 67, 72], // Fmaj9
      [50, 57, 60, 64, 69], // Dm9
      [48, 55, 60, 64, 67], // Cmaj7
      [46, 53, 57, 62, 65], // Bbmaj7
    ],
    melody: [76, 74, 72, 74, 79, 76, 74, 72, 77, 76, 74, 72, 69, 72, 74, 72],
  },
  carride: {
    tempo: 72,
    chords: [
      [52, 59, 62, 67, 71], // Em7
      [48, 55, 59, 64, 67], // Cmaj7
      [43, 50, 55, 59, 62], // Gmaj7
      [50, 57, 62, 66, 69], // Dmaj
    ],
    melody: [74, 71, 67, 71, 76, 74, 71, 69, 74, 76, 78, 74, 71, 69, 67, 71],
  },
  festival: {
    tempo: 82,
    chords: [
      [55, 62, 66, 71, 74], // Gmaj9
      [52, 59, 62, 67, 71], // Em9
      [48, 55, 59, 64, 67], // Cmaj7
      [50, 57, 60, 66, 69], // D9
    ],
    melody: [79, 78, 74, 71, 74, 79, 81, 79, 76, 74, 71, 74, 78, 76, 74, 79],
  },
  teastall: {
    tempo: 60,
    chords: [
      [53, 60, 64, 69, 72], // Fmaj7
      [48, 55, 59, 64, 67], // Cmaj7
      [50, 57, 60, 65, 69], // Dm7
      [46, 53, 57, 62, 67], // Bbmaj9
    ],
    melody: [72, 74, 76, 79, 76, 74, 72, 69, 74, 72, 69, 67, 72, 74, 76, 72],
  },
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.reverb = null;
    this.mood = "museum";
    this.muted = false;
    this.volume = 0.55;
    this.stepTimer = null;
    this.stepIndex = 0;
    this.roadHumGain = null;
    this.started = false;
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.volume;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.72;
    this.musicGain.connect(this.masterGain);

    // Warm room convolution impulse response
    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = this._createImpulse(2.8, 2.4);
    const reverbWet = this.ctx.createGain();
    reverbWet.gain.value = 0.42;
    this.reverb.connect(reverbWet);
    reverbWet.connect(this.musicGain);

    // Subtle soft filtered road hum for the car ride
    this._createRoadHum();

    this.started = true;
    this._startSequencer();
  }

  _createImpulse(seconds, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buf = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buf;
  }

  _createRoadHum() {
    const rate = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, rate * 2, rate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.0;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;
    this.roadHumGain = this.ctx.createGain();
    this.roadHumGain.gain.value = 0;
    src.connect(filter);
    filter.connect(this.roadHumGain);
    this.roadHumGain.connect(this.masterGain);
    src.start();
  }

  setMood(mood) {
    if (!PROGRESSIONS[mood]) return;
    this.mood = mood;
    if (this.roadHumGain && this.ctx) {
      const target = mood === "carride" ? 0.16 : 0;
      this.roadHumGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.8);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && !this.muted && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
    return this.muted;
  }

  _startSequencer() {
    if (this.stepTimer) clearTimeout(this.stepTimer);
    const tick = () => {
      if (!this.ctx) return;
      const prog = PROGRESSIONS[this.mood] || PROGRESSIONS.museum;
      const eighthMs = (60 / prog.tempo) * 500;
      const now = this.ctx.currentTime;

      const chordIdx = Math.floor(this.stepIndex / 8) % prog.chords.length;
      const inBar = this.stepIndex % 8;
      const chord = prog.chords[chordIdx];

      // Lush warm pad swell on beat 1 of each bar
      if (inBar === 0) {
        chord.slice(0, 4).forEach((m) => this._playPad(MIDI_TO_HZ(m), (eighthMs * 8) / 1000, now, 0.036));
      }

      // Gentle acoustic-like arpeggio note
      const arpOrder = [0, 2, 1, 3, 2, 4, 3, 1];
      const arpNote = chord[arpOrder[inBar] % chord.length];
      this._playFeltNote(MIDI_TO_HZ(arpNote), 1.9, now, inBar === 0 ? 0.085 : 0.056);

      // Soft lyrical melody every other beat
      if (inBar % 2 === 0 && (this.stepIndex % 16 !== 14)) {
        const melMidi = prog.melody[(Math.floor(this.stepIndex / 2)) % prog.melody.length];
        this._playFeltNote(MIDI_TO_HZ(melMidi), 2.8, now + 0.02, 0.068, true);
      }

      this.stepIndex++;
      this.stepTimer = setTimeout(tick, eighthMs);
    };
    tick();
  }

  _playFeltNote(freq, dur, startTime, gainPeak, sparkle = false) {
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc.type = "triangle";
    osc2.type = "sine";
    osc.frequency.value = freq;
    osc2.frequency.value = freq * (sparkle ? 2 : 1.002);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(sparkle ? 2400 : 1400, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    const mix2 = this.ctx.createGain();
    mix2.gain.value = sparkle ? 0.14 : 0.35;

    osc.connect(filter);
    osc2.connect(mix2);
    mix2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    gain.connect(this.reverb);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + dur + 0.05);
    osc2.stop(startTime + dur + 0.05);
  }

  _playPad(freq, dur, startTime, gainPeak) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.9);
    gain.gain.linearRampToValueAtTime(gainPeak * 0.65, startTime + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur + 0.8);
    osc.connect(gain);
    gain.connect(this.musicGain);
    gain.connect(this.reverb);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.9);
  }

  // ---------- Subtle Interactive Foley ----------
  playChime() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [659.25, 783.99, 1046.5].forEach((f, i) => {
      this._playFeltNote(f, 1.4, now + i * 0.08, 0.06, true);
    });
  }

  playFootstep(surface = "marble") {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const buf = this.ctx.createBuffer(1, 2400, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 280);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = surface === "marble" ? 950 + Math.random() * 200 : 520 + Math.random() * 140;
    filter.Q.value = 1.8;
    const gain = this.ctx.createGain();
    gain.gain.value = surface === "marble" ? 0.045 : 0.038;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  playShutter() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const buf = this.ctx.createBuffer(1, 5000, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 320);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.22;
    src.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  playTeaClink() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(2180, now);
    osc.frequency.exponentialRampToValueAtTime(2060, now + 0.35);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(gain);
    gain.connect(this.reverb);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  playFireworkBurst(intensity = 1.0) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Deep muffled boom
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(115 + Math.random() * 35, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.45);
    const bGain = this.ctx.createGain();
    bGain.gain.setValueAtTime(0.24 * intensity, now);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    osc.connect(bGain);
    bGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.55);

    // Sparkling crackle burst
    const len = Math.floor(this.ctx.sampleRate * 0.85);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.2);
      const spark = Math.random() > 0.94 ? 2.1 : 0.7;
      data[i] = (Math.random() * 2 - 1) * env * spark * 0.5;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1100;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.16 * intensity;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.reverb);
    src.start(now);
  }

  playCelebrationSwell() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Radiant Fmaj9 swell for "Happy New Year!"
    [53, 60, 64, 67, 72, 76, 81].forEach((m, i) => {
      this._playPad(MIDI_TO_HZ(m), 5.2, now + i * 0.06, 0.052);
    });
  }
}
