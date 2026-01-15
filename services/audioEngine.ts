
import { ToneSettings } from '../types';

interface ActiveNote {
  osc: OscillatorNode;
  gain: GainNode;
  baseFreq: number;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private distortion: WaveShaperNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private reverb: ConvolverNode | null = null;
  private activeNotes: Map<string, ActiveNote> = new Map();

  async init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    this.masterGain = this.ctx.createGain();
    this.distortion = this.ctx.createWaveShaper();
    this.filter = this.ctx.createBiquadFilter();
    
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 2000;

    this.reverb = this.ctx.createConvolver();
    const length = 2 * this.ctx.sampleRate;
    const impulse = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    for (let i = 0; i < 2; i++) {
      const channel = impulse.getChannelData(i);
      for (let j = 0; j < length; j++) {
        channel[j] = (Math.random() * 2 - 1) * Math.exp(-j / (this.ctx.sampleRate * 0.5));
      }
    }
    this.reverb.buffer = impulse;

    this.distortion.connect(this.filter);
    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    
    this.updateSettings({ distortion: 0.5, reverb: 0.3, gain: 0.5, tone: 0.7 });
  }

  private makeDistortionCurve(amount: number) {
    const k = amount * 100;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  updateSettings(settings: ToneSettings) {
    if (!this.ctx || !this.distortion || !this.masterGain || !this.filter) return;
    this.distortion.curve = this.makeDistortionCurve(settings.distortion);
    this.masterGain.gain.setTargetAtTime(settings.gain, this.ctx.currentTime, 0.05);
    this.filter.frequency.setTargetAtTime(500 + (settings.tone * 8000), this.ctx.currentTime, 0.05);
  }

  startNote(id: string, frequency: number) {
    if (!this.ctx || !this.distortion) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    // Stop existing note for this string if it exists
    this.stopNote(id);

    const osc = this.ctx.createOscillator();
    const pluckGain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
    
    pluckGain.gain.setValueAtTime(0, this.ctx.currentTime);
    pluckGain.gain.linearRampToValueAtTime(0.8, this.ctx.currentTime + 0.005);
    // Longer sustain for bending
    pluckGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 3.0);

    osc.connect(pluckGain);
    pluckGain.connect(this.distortion);

    osc.start();
    this.activeNotes.set(id, { osc, gain: pluckGain, baseFreq: frequency });
  }

  updateBend(id: string, bendAmount: number) {
    const note = this.activeNotes.get(id);
    if (!note || !this.ctx) return;
    
    // bendAmount is -100 to 100. Let's map it to cents (100 cents = 1 semitone)
    // Pulling a string usually increases pitch regardless of direction (tension)
    const cents = Math.abs(bendAmount) * 2; 
    note.osc.detune.setTargetAtTime(cents, this.ctx.currentTime, 0.05);
  }

  stopNote(id: string) {
    const note = this.activeNotes.get(id);
    if (note && this.ctx) {
      const releaseTime = this.ctx.currentTime + 0.1;
      note.gain.gain.cancelScheduledValues(this.ctx.currentTime);
      note.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
      note.osc.stop(releaseTime);
      this.activeNotes.delete(id);
    }
  }

  pluck(frequency: number = 82.41) {
    const tempId = `pluck-${Date.now()}`;
    this.startNote(tempId, frequency);
    setTimeout(() => this.stopNote(tempId), 1600);
  }
}

export const audioEngine = new AudioEngine();
