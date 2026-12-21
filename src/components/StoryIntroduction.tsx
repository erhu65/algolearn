import MdDoc from "./MdDoc";

/** StoryIntroduction — Stage 1 (Problem Introduction) container. */
export default function StoryIntroduction({ md }: { md: string }) {
  return (
    <div className="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 p-4 dark:border-amber-500 dark:bg-amber-950/20">
      <MdDoc md={md} />
    </div>
  );
}