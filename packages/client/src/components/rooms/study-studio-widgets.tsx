import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CloudRain,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Timer,
  VolumeX,
  Waves,
} from "lucide-react";
import { ambientSound, type AmbientSoundType } from "@/lib/ambient-sound";

type TimerMode = "focus" | "short" | "long";

const TIMER_PRESETS: Record<TimerMode, { label: string; seconds: number }> = {
  focus: { label: "25m", seconds: 25 * 60 },
  short: { label: "5m", seconds: 5 * 60 },
  long: { label: "15m", seconds: 15 * 60 },
};

const SOUND_CYCLE: AmbientSoundType[] = ["off", "rain", "brown", "binaural"];

export function CompactFocusDock() {
  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(TIMER_PRESETS.focus.seconds);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState<AmbientSoundType>("off");

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          toast.success(
            mode === "focus"
              ? "Focus sprint complete! Time for a break."
              : "Break finished! Ready to focus."
          );
          return TIMER_PRESETS[mode].seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, mode]);

  useEffect(() => {
    return () => {
      ambientSound.stop();
    };
  }, []);

  const cycleMode = () => {
    const order: TimerMode[] = ["focus", "short", "long"];
    const next = order[(order.indexOf(mode) + 1) % order.length];
    setRunning(false);
    setMode(next);
    setSecondsLeft(TIMER_PRESETS[next].seconds);
  };

  const cycleSound = () => {
    const next = SOUND_CYCLE[(SOUND_CYCLE.indexOf(sound) + 1) % SOUND_CYCLE.length];
    setSound(next);
    ambientSound.start(next, 0.22);
    if (next !== "off") {
      const labels: Record<Exclude<AmbientSoundType, "off">, string> = {
        rain: "Rain ambience",
        brown: "Warm brown noise",
        binaural: "Focus hum",
      };
      toast.info(`Playing ${labels[next]}`);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="px-3 py-2.5 border-t border-border/40 bg-background/40 flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={cycleMode}
          className="h-7 px-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/15 text-[11px] font-mono font-semibold flex items-center gap-1 cursor-pointer transition shrink-0"
          title="Click to switch timer preset (25m / 5m / 15m)"
        >
          <Timer className="h-3 w-3" />
          {TIMER_PRESETS[mode].label}
        </button>
        <span className="font-mono text-sm font-bold text-foreground tabular-nums">
          {mins}:{secs}
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => setRunning((v) => !v)}
          className="h-7 w-7 rounded-lg bg-primary text-primary-foreground hover:opacity-90 flex items-center justify-center cursor-pointer transition"
          title={running ? "Pause timer" : "Start timer"}
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(TIMER_PRESETS[mode].seconds);
          }}
          className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center cursor-pointer transition"
          title="Reset timer"
        >
          <RotateCcw className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={cycleSound}
          className={`h-7 w-7 rounded-lg flex items-center justify-center cursor-pointer transition ${
            sound !== "off"
              ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
          title={`Ambient sound: ${sound} (click to cycle)`}
        >
          {sound === "off" && <VolumeX className="h-3.5 w-3.5" />}
          {sound === "rain" && <CloudRain className="h-3.5 w-3.5" />}
          {sound === "brown" && <Waves className="h-3.5 w-3.5" />}
          {sound === "binaural" && <Headphones className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}
