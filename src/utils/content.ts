import { AlgoTrace, IndexEntry, ModuleMeta, QuizQuestion } from "../types";

const CACHE: Record<string, unknown> = {};

export async function loadJSON<T>(url: string): Promise<T> {
  if (url in CACHE) return CACHE[url] as T;
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`fetch ${url}: ${r.status}`);
  const j = (await r.json()) as T;
  CACHE[url] = j;
  return j;
}

export async function loadIndex(): Promise<IndexEntry[]> {
  return loadJSON<IndexEntry[]>("./content/index.json");
}

export async function loadModule(cat: string, id: string) {
  const base = `./content/courses/${cat}/${id}`;
  const [meta, trace, quiz] = await Promise.all([
    loadJSON<ModuleMeta>(`${base}/metadata.json`),
    loadJSON<any>(`${base}/trace.json`).catch(() => null),
    loadJSON<QuizQuestion[] | null>(`${base}/quiz.json`).catch(() => null),
  ]);
  return { base, meta, trace, quiz };
}

export function loadMd(base: string, name: string): Promise<string> {
  return fetch(`${base}/${name}.md`, { cache: "no-store" }).then((r) => r.text());
}

const PKEY = "algolearn-progress";

export function getProgress(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(PKEY) || "{}");
  } catch {
    return {};
  }
}

export function markSectionDone(cat: string, id: string, section: string) {
  const p = getProgress();
  const key = `${cat}/${id}`;
  const done = new Set(p[key] || []);
  done.add(section);
  p[key] = [...done];
  localStorage.setItem(PKEY, JSON.stringify(p));
  window.dispatchEvent(new Event("algolearn-progress"));
}

export function sectionDone(cat: string, id: string, section: string) {
  const p = getProgress();
  return (p[`${cat}/${id}`] || []).includes(section);
}
