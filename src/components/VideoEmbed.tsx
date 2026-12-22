export default function VideoEmbed({ src, title }: { src: string; title: string }) {
  const m = src.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  const id = m ? m[1] : "";
  if (!id) return <p className="text-sm text-slate-500">影片連結無法解析。</p>;
  return (
    <div className="aspect-video min-h-[240px] w-full overflow-hidden rounded-lg">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube.com/embed/${id}`}
        title={title}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
