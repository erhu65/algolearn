import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

export default function KnowledgeGraph({ url }: { url: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    let alive = true;
    fetch(url)
      .then((r) => r.json())
      .then((d: { mermaid: string; clicks?: { label: string; href: string }[] }) => {
        const dark = document.documentElement.classList.contains("dark");
        mermaid.initialize({
          startOnLoad: false,
          theme: dark ? "dark" : "neutral",
          securityLevel: "loose",
        });
        return mermaid.render(
          "kg" + Math.random().toString(36).slice(2),
          d.mermaid
        ).then((r) => {
          if (!alive || !ref.current) return;
          ref.current.innerHTML = r.svg;
          for (const c of d.clicks || []) {
            const g = [...ref.current.querySelectorAll("g.node")].find(
              (n) => (n.textContent || "").includes(c.label)
            );
            if (g) {
              (g as HTMLElement).style.cursor = "pointer";
              g.addEventListener("click", () => {
                if (/^https?:/.test(c.href)) window.open(c.href, "_blank");
                else window.location.hash = c.href;
              });
            }
          }
        });
      })
      .catch((e) => alive && setErr(String(e)));
    return () => { alive = false; };
  }, [url]);
  if (err) return <p className="text-sm text-red-500">{err}</p>;
  return <div ref={ref} className="flex justify-center overflow-x-auto" />;
}
