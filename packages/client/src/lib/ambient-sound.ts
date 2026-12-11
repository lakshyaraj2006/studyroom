export type AmbientSoundType = "off" | "rain" | "brown" | "binaural";

/**
 * Lightweight Web Audio API soundscape synthesizer for distraction-free study rooms.
 * Requires zero external audio files and starts only on user interaction.
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private activeSource: AudioNode | null = null;
  private extraNodes: AudioNode[] = [];
  private currentType: AmbientSoundType = "off";
  private volume = 0.25;

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public stop() {
    if (this.activeSource) {
      try {
        if ("stop" in this.activeSource && typeof (this.activeSource as AudioScheduledSourceNode).stop === "function") {
          (this.activeSource as AudioScheduledSourceNode).stop();
        }
        this.activeSource.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
      this.activeSource = null;
    }
    this.extraNodes.forEach((node) => {
      try {
        if ("stop" in node && typeof (node as AudioScheduledSourceNode).stop === "function") {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore
      }
    });
    this.extraNodes = [];
    this.currentType = "off";
  }

  public start(type: AmbientSoundType, vol?: number) {
    if (typeof vol === "number") {
      this.volume = Math.max(0, Math.min(1, vol));
    }

    if (type === "off") {
      this.stop();
      return;
    }

    if (this.currentType === type && this.activeSource) {
      this.setVolume(this.volume);
      return;
    }

    this.stop();

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    masterGain.connect(this.ctx.destination);
    this.gainNode = masterGain;

    if (type === "rain" || type === "brown") {
      const bufferSize = this.ctx.sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === "brown") {
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 2.8;
        } else {
          // Soft filtered pink-ish rain texture
          lastOut = (lastOut + 0.08 * white) / 1.08;
          data[i] = (lastOut * 1.4 + white * 0.14) * 0.7;
        }
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = type === "rain" ? "bandpass" : "lowpass";
      filter.frequency.value = type === "rain" ? 950 : 340;
      filter.Q.value = type === "rain" ? 0.45 : 0.7;

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start();

      this.activeSource = noise;
      this.extraNodes = [filter, masterGain];
    } else if (type === "binaural") {
      // Warm 140Hz + 146Hz soft theta/alpha focus hum
      const oscLeft = this.ctx.createOscillator();
      const oscRight = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.22;

      oscLeft.type = "sine";
      oscRight.type = "sine";
      oscLeft.frequency.value = 140;
      oscRight.frequency.value = 146;

      oscLeft.connect(subGain);
      oscRight.connect(subGain);
      subGain.connect(masterGain);

      oscLeft.start();
      oscRight.start();

      this.activeSource = oscLeft;
      this.extraNodes = [oscRight, subGain, masterGain];
    }

    this.currentType = type;
  }
}

export const ambientSound = new AmbientSoundEngine();
