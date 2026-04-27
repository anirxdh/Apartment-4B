import { Howl, Howler } from "howler";

type Bus = "music" | "ambient" | "voice" | "sfx";

const BUS_DEFAULT_VOLUME: Record<Bus, number> = {
  music: 0.7,
  ambient: 0.6,
  voice: 1.0,
  sfx: 0.9,
};

interface PlayOptions {
  bus?: Bus;
  loop?: boolean;
  volume?: number;
  fadeMs?: number;
  onEnd?: () => void;
}

class AudioManagerImpl {
  private context: AudioContext | null = null;
  private busGains: Record<Bus, number> = { ...BUS_DEFAULT_VOLUME };
  private active: Map<string, Howl> = new Map();
  private duckTimers: number[] = [];

  /** Must be called inside a user-gesture handler. */
  async unlock(): Promise<void> {
    if (this.context) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    this.context = new Ctx();
    if (this.context.state === "suspended") {
      await this.context.resume();
    }
    // Howler shares the same global context; nudge it.
    if (Howler.ctx && Howler.ctx.state === "suspended") {
      await Howler.ctx.resume();
    }
    Howler.volume(1.0);
  }

  isUnlocked(): boolean {
    return this.context !== null && this.context.state === "running";
  }

  /** Play a sound on a bus. Returns a stop handle. */
  play(id: string, src: string, opts: PlayOptions = {}): () => void {
    const bus = opts.bus ?? "sfx";
    const baseVol = opts.volume ?? 1;
    const looping = opts.loop ?? false;
    const userOnEnd = opts.onEnd;
    const sound = new Howl({
      src: [src],
      loop: looping,
      volume: baseVol * this.busGains[bus],
      onend: () => {
        // Auto-evict non-looping sounds from the active map so it doesn't
        // grow unbounded as one-shot SFX accumulate.
        if (!looping) {
          this.active.delete(id);
          try {
            sound.unload();
          } catch {
            /* noop */
          }
        }
        userOnEnd?.();
      },
    });
    sound.play();
    if (opts.fadeMs) {
      sound.fade(0, baseVol * this.busGains[bus], opts.fadeMs);
    }
    this.active.set(id, sound);
    return () => this.stop(id);
  }

  stop(id: string, fadeMs = 0): void {
    const s = this.active.get(id);
    if (!s) return;
    if (fadeMs > 0) {
      s.fade(s.volume(), 0, fadeMs);
      window.setTimeout(() => {
        s.stop();
        this.active.delete(id);
      }, fadeMs);
    } else {
      s.stop();
      this.active.delete(id);
    }
  }

  stopAll(): void {
    this.active.forEach((s) => s.stop());
    this.active.clear();
  }

  /** Duck the ambient bus while a voice cue plays. */
  duckAmbient(durationMs: number, depthDb = -12): void {
    const ambientSounds = Array.from(this.active.entries()).filter(
      ([id]) => id.startsWith("ambient:") || id.startsWith("music:"),
    );
    const factor = Math.pow(10, depthDb / 20); // -12dB ≈ 0.25
    ambientSounds.forEach(([, s]) => {
      const orig = s.volume();
      s.fade(orig, orig * factor, 250);
      const t = window.setTimeout(() => {
        s.fade(s.volume(), orig, 400);
      }, durationMs);
      this.duckTimers.push(t);
    });
  }

  setBusVolume(bus: Bus, volume: number): void {
    this.busGains[bus] = volume;
  }
}

export const audioManager = new AudioManagerImpl();
