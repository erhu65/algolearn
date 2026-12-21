import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AlgoTrace, Prediction, TraceStep } from "../types";

/**
 * TracePlayer — the synchronized execution engine's single source of truth.
 *
 * One playback state (step / playing / speed) drives EVERYTHING on the module
 * page: visualization, step narration, prediction challenges, pass summaries
 * and synchronized code highlighting. Auto-advance while playing; playback
 * automatically pauses when a prediction challenge is reached, so learners
 * must interact before continuing.
 */
export interface PlayerState {
  trace: AlgoTrace;
  step: number;
  cur: TraceStep;
  last: number;
  playing: boolean;
  speed: number;
  prediction?: Prediction;
  goto: (n: number) => void;
  next: () => void;
  prev: () => void;
  restart: () => void;
  togglePlay: () => void;
  setSpeed: (v: number) => void;
}

const Ctx = createContext<PlayerState | null>(null);

export function TracePlayerProvider({
  trace,
  children,
}: {
  trace: AlgoTrace;
  children: ReactNode;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = trace.steps.length - 1;
  const cur = trace.steps[Math.min(step, last)];
  const prediction = trace.predictions?.find((p) => p.after === cur.id);

  // auto-advance
  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => Math.min(s + 1, last)), 850 / speed);
    return () => clearTimeout(t);
  }, [playing, step, speed, last]);

  // pause at prediction challenges (force interaction at decision points)
  useEffect(() => {
    if (trace.predictions?.some((p) => p.after === cur.id)) setPlaying(false);
  }, [cur.id, trace]);

  const value = useMemo<PlayerState>(
    () => ({
      trace,
      step,
      cur,
      last,
      playing,
      speed,
      prediction,
      goto: (n: number) => setStep(Math.max(0, Math.min(last, n))),
      next: () => setStep((s) => Math.min(s + 1, last)),
      prev: () => setStep((s) => Math.max(0, s - 1)),
      restart: () => {
        setStep(0);
        setPlaying(false);
      },
      togglePlay: () => setPlaying((p) => !p),
      setSpeed,
    }),
    [trace, step, cur, last, playing, speed, prediction]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTracePlayer(): PlayerState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTracePlayer must be used within TracePlayerProvider");
  return v;
}

/** Nullable variant for components that also work without a trace. */
export function useTracePlayerOptional(): PlayerState | null {
  return useContext(Ctx);
}