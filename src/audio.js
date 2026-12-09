// Each row is one bar of a six-eighths pasaje. Degrees span two octaves.
// The bass accents 1 and 4 while the cuatro answers in three pairs.
const scores = [
  { root: 62, bpm: 101, chords: [0, 4, 5, 3], melody: [[4, null, 6, 7, 6, 4], [1, 3, null, 4, null, 1]] },
  { root: 65, bpm: 108, chords: [0, 3, 1, 4], melody: [[0, 2, 4, null, 5, 4], [6, null, 4, 2, null, 1]] },
  { root: 67, bpm: 118, chords: [0, 1, 4, 0], melody: [[4, 7, 6, 4, 2, 4], [5, 4, null, 1, 3, 2]] },
  { root: 60, bpm: 93, chords: [0, 5, 3, 4], melody: [[2, null, 4, 6, null, 4], [2, 1, null, 0, null, 2]] },
  { root: 62, bpm: 109, minor: true, chords: [0, 3, 5, 4], melody: [[0, null, 2, 3, 2, null], [4, 6, 4, null, 1, 0]] },
  { root: 64, bpm: 83, minor: true, chords: [0, 5, 2, 4], melody: [[7, null, null, 4, null, 2], [3, null, 1, 0, null, null]] },
  { root: 59, bpm: 104, minor: true, chords: [0, 6, 3, 4], melody: [[2, 3, null, 4, 1, 0], [4, null, 6, 5, null, 2]] },
  { root: 62, bpm: 119, chords: [0, 4, 3, 0], melody: [[4, 6, 7, null, 9, 7], [6, 4, null, 2, 4, 7]] }
];
const major = [0, 2, 4, 5, 7, 9, 11];
const minor = [0, 2, 3, 5, 7, 8, 10];
const limit = (n, low, high) => Math.min(high, Math.max(low, n));
function pitch(score, degree, octave = 0) {
  const scale = score.minor ? minor : major;
  const midi = score.root + scale[(degree % 7 + 7) % 7] + 12 * (Math.floor(degree / 7) + octave);
  return 440 * 2 ** ((midi - 69) / 12);
}

export class Sound {
  constructor() {
    this.volume = 0.65;
    this.mute = false;
    this.level = -1;
    this.surface = 'dirt';
    this.paused = false;
  }

  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    if (!this.ctx) {
      this.ctx = new Audio();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.mute ? 0 : this.volume * 0.65;
      this.master.connect(this.ctx.destination);
      const length = Math.ceil(this.ctx.sampleRate * 0.7);
      this.noise = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const samples = this.noise.getChannelData(0);
      let seed = 1777;
      for (let i = 0; i < length; i++) {
        seed = (seed * 16807) % 2147483647;
        samples[i] = seed / 1073741824 - 1;
      }
      // Shared harmonics for a light wire-string attack and a rounder harp.
      const wave = (harmonics) => this.ctx.createPeriodicWave(
        new Float32Array(harmonics.length), new Float32Array(harmonics)
      );
      this.harp = wave([0, 1, 0.31, 0.18, 0.09, 0.055, 0.02]);
      this.cuatro = wave([0, 1, 0.65, 0.32, 0.39, 0.12, 0.15, 0.06]);
      this.beat = this.step = this.hoof = this.ambient = 0;
      this.tick = this.stride = this.gallop = 0;
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
      return this.ctx.resume().catch(() => {});
    }
  }

  configure({ volume = this.volume, mute = this.mute } = {}) {
    if (Number.isFinite(Number(volume))) this.volume = limit(Number(volume), 0, 1);
    this.mute = Boolean(mute);
    if (this.master) this.master.gain.setTargetAtTime(
      this.mute ? 0 : this.volume * 0.65, this.ctx.currentTime, 0.02
    );
  }

  voice(source, when, duration, loudness, filter) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.00011, loudness), when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    if (filter) {
      source.connect(filter);
      filter.connect(gain);
    } else source.connect(gain);
    gain.connect(this.master);
    source.onended = () => { source.disconnect(); gain.disconnect(); filter?.disconnect(); };
    source.start(when);
    source.stop(when + duration + 0.005);
  }

  note(freq, when, duration, loudness, instrument = 'sine', endFreq = freq) {
    const oscillator = this.ctx.createOscillator();
    if (typeof instrument === 'string') oscillator.type = instrument;
    else oscillator.setPeriodicWave(instrument);
    oscillator.frequency.setValueAtTime(freq, when);
    if (endFreq !== freq) oscillator.frequency.exponentialRampToValueAtTime(endFreq, when + duration);
    this.voice(oscillator, when, duration, loudness);
  }

  brush(when, duration, loudness, freq, kind = 'bandpass', q = 0.65) {
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = kind;
    filter.frequency.value = freq;
    filter.Q.value = q;
    this.voice(source, when, duration, loudness, filter);
  }

  playPulse(when, urgency) {
    const score = scores[this.level];
    const bar = Math.floor(this.tick / 6);
    const beat = this.tick % 6;
    const chord = score.chords[bar % score.chords.length];
    if (beat === 0 || beat === 3) {
      this.note(pitch(score, chord + (beat === 3 ? 4 : 0), -2), when, 0.46, 0.14, this.harp);
    }
    if (beat === 1 || beat === 3 || beat === 5) {
      for (const [i, offset] of [0, 2, 4].entries()) {
        this.note(pitch(score, chord + offset, -1), when + i * 0.009,
          beat === 5 ? 0.095 : 0.19, 0.045, this.cuatro);
      }
    }
    const degree = score.melody[bar % 2][beat];
    if (degree !== null) {
      this.note(pitch(score, degree), when + 0.014, this.level === 5 ? 0.7 : 0.46, 0.115, this.harp);
    }
    this.brush(when, beat % 2 ? 0.055 : 0.09, (beat % 2 ? 0.045 : 0.07) + urgency * 0.085, 6100);
    if (urgency > 0.3 && (beat === 0 || beat === 4)) {
      this.note(120, when, 0.12, urgency * 0.20, 'sine', 55);
    }
    this.tick++;
  }

  foot(when, strong = false) {
    const gain = strong ? 0.24 : 0.10;
    if (['wood', 'deck', 'canoe', 'plank', 'madera', 'sink', 'post'].includes(this.surface)) {
      this.note(285 + this.stride % 2 * 30, when, 0.075, gain * 0.7, 'triangle', 125);
      this.brush(when, 0.045, gain, 1700);
    } else if (['water', 'mud', 'barro', 'agua', 'wet'].includes(this.surface)) {
      this.brush(when, 0.15, gain * 1.5, 950);
      this.note(110, when, 0.085, gain * 0.7, 'sine', 64);
    } else {
      this.brush(when, 0.065, gain, 1450);
      this.note(105, when, 0.065, gain * 0.7, 'sine', 60);
    }
    this.stride++;
  }

  update({ level = 0, time = 0, distance = 250, surface = 'dirt', speed = 230, grounded = true, paused = false } = {}) {
    if (!this.ctx) return;
    this.surface = surface;
    const now = this.ctx.currentTime;
    level = limit(Math.trunc(level), 0, scores.length - 1);
    if (level !== this.level || time < this.lastTime - 0.25) {
      this.level = level;
      this.tick = this.gallop = 0;
      this.beat = this.step = this.hoof = this.ambient = now;
    }
    this.lastTime = time;
    if (this.paused || paused || this.mute || this.ctx.state !== 'running') {
      this.beat = this.step = this.hoof = this.ambient = now + 0.03;
      this.paused = paused;
      if (paused || this.mute || this.ctx.state !== 'running') return;
    }
    const urgency = limit(1 - distance / 300, 0, 1);
    const interval = 60 / scores[level].bpm / 3;
    if (this.beat < now - interval) this.beat = now;
    while (this.beat < now + 0.075) {
      this.playPulse(Math.max(now, this.beat), urgency);
      this.beat += interval;
    }
    if (now >= this.step && grounded && speed > 10) {
      this.foot(now);
      this.step = now + limit(52 / speed, 0.135, 0.34);
    }
    if (now >= this.hoof) {
      const force = 0.018 + urgency * 0.21;
      if(level===5){
        this.brush(now,.18,force*.55,1650);
        this.hoof=now+.48;
      }else if(level===3||level===4){
        this.brush(now,.13,force,level===3?950:480);
        this.hoof=now+(level===3?.37:.24);
      }else{
        this.note(level===1?170:112, now, 0.115, force, 'triangle', 60);
        this.brush(now, 0.065, force * 0.7, 700);
        this.hoof = now + [0.088, 0.105, 0.28][this.gallop++ % 3];
      }
    }
    if (now >= this.ambient) {
      const air = 1 - urgency * 0.8;
      if (level === 3 || level === 4) this.brush(now, 1.1, air * 0.065, level === 4 ? 2800 : 950);
      else {
        const chirp = level === 5 || level === 6 ? 3400 : 1800;
        this.note(chirp, now, 0.08, air * 0.024, 'sine', chirp * 1.19);
        this.note(chirp * 1.1, now + 0.13, 0.09, air * 0.020, 'sine', chirp);
      }
      this.ambient = now + (level === 4 ? 0.88 : 3.4 + Math.sin(time) * 0.65);
    }
  }

  effect(name) {
    if (!this.ctx || this.ctx.state !== 'running' || this.mute) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'rustle': this.brush(t,.14,.085,1250);break;
      case 'whistle': this.note(938,t,.16,.1,'sine',1240);this.note(1040,t+.18,.12,.1,'sine',754);break;
      case 'thunder': this.brush(t,.23,.17,430);this.note(76,t,.25,.11,'triangle',40);break;
      case 'bounce': this.note(200,t,.18,.15,'triangle',490);this.brush(t,.09,.06,720);break;
      case 'wing': this.note(490,t,.22,.12,'sine',350);this.note(370,t+.24,.16,.1,'sine',315);break;
      case 'chime': this.note(660,t,.14,.12,this.harp);this.note(880,t+.09,.22,.12,this.harp);break;
      case 'jump': this.brush(t, 0.13, 0.12, 2200); break;
      case 'land': this.foot(t, true); break;
      case 'stumble': this.brush(t, 0.26, 0.34, 750); this.note(160, t, 0.22, 0.20, 'triangle', 62); break;
      case 'gate':
        this.note(170, t, 0.18, 0.38, 'triangle', 70);
        this.brush(t + 0.06, 0.09, 0.32, 2000);
        this.note(910, t + 0.10, 0.10, 0.10, 'sine', 610); break;
      case 'win':
        [0, 2, 4, 7].forEach((n, i) => this.note(pitch(scores[7], n), t + i * 0.135, 0.8, 0.22, this.harp)); break;
      case 'fall': this.note(290, t, 0.4, 0.14, this.harp, 78); break;
      case 'cart':
        [0, 0.12, 0.25].forEach(d => this.note(230, t + d, 0.095, 0.15, 'triangle', 165)); break;
      case 'water': this.brush(t, 0.48, 0.36, 1200); break;
    }
  }
}
