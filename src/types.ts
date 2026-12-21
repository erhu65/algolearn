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

export interface TraceStep {
  op: string;
  node?: string;
  desc: string;
  dist: Record<string, number>;
  visited: string[];
  frontier: string[];
  prev: Record<string, string | null>;
  relax?: { from: string; to: string; old: number; fresh: number };
}

export interface Trace {
  graph: { nodes: { id: string; x: number; y: number }[];
           edges: { u: string; v: string; w: number }[] };
  start: string;
  goal: string;
  steps: TraceStep[];
  path: string[];
}
