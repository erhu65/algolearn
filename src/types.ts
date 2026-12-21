export interface ModuleMeta {
  id: string;
  title: string;
  title_zh: string;
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  simulator?: string;
  source_video: string;
  video_title?: string;
  channel?: string;
  tags: string[];
  prerequisites: string[];
  learning_objectives: string[];
  sections: string[];
  assets: Record<string, string>;
  created_at: string;
  updated_at: string;
}

export interface IndexEntry {
  id: string;
  category: string;
  title: string;
  title_zh: string;
  difficulty: string;
  tags: string[];
  description: string;
  path: string;
}

export interface QuizQuestion {
  id: string;
  type: "mc" | "tf" | "short" | "trace";
  difficulty: "beginner" | "intermediate" | "advanced";
  question: string;
  options?: string[];
  answer: string | number | boolean;
  explain: string;
}

// ---- Synchronized execution trace v2 ----
// One structured trace is the single source of truth: it drives the
// visualization, step narration (what/why/result/remember), prediction
// challenges, pass summaries and synchronized code highlighting.

export interface TraceStep {
  id: number;
  /** Round/iteration number; 0 = initialization. */
  phase: number;
  /** Machine action key: init|cmp|swap|passend|done|select|confirm|relax|path */
  action: string;
  action_zh: string;
  /** A. What is happening (plain language). */
  narration: string;
  /** B. Why are we doing this. */
  why: string;
  /** C. What happens next / result of the operation. */
  result: string;
  /** D. What should the learner remember. */
  remember?: string;
  /** Terminology key (see StepNarration CONCEPT_ZH). */
  concept?: string;
  /** Line in examples/*.py to highlight. */
  codeLine?: number;
  /** Line in examples/*.js to highlight. */
  codeLineJs?: number;
  // --- array-based algorithm state ---
  arr?: number[];
  a?: number;
  b?: number;
  sorted_from?: number;
  comparisons?: number;
  swaps?: number;
  // --- graph-based algorithm state ---
  node?: string;
  dist?: Record<string, number | null>;
  prev?: Record<string, string | null>;
  visited?: string[];
  frontier?: string[];
  relax?: { from: string; to: string; old: number; fresh: number };
}

export interface PassSummary {
  phase: number;
  title: string;
  points: string[];
}

export interface Prediction {
  /** Show this challenge when the current step id equals `after`. */
  after: number;
  question: string;
  options: string[];
  /** Index into options. */
  answer: number;
  explain: string;
  misconception?: string;
}

export interface AlgoTrace {
  kind: string;
  algorithm: string;
  version: number;
  input?: number[];
  graph?: {
    nodes: { id: string; x: number; y: number }[];
    edges: { u: string; v: string; w: number }[];
  };
  start?: string;
  goal?: string;
  path?: string[];
  steps: TraceStep[];
  passes?: PassSummary[];
  predictions?: Prediction[];
}