export default function CardMedia({ media, cardName }) {
  if (!media || media.length === 0) return null;

  return (
    <section className="mb-8">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
        Görsel & Video
      </h2>
      <div className="space-y-4">
        {media.map((item) => (
          <div key={item.id}>
            {item.type === "image" ? (
              <img
                src={item.url}
                alt={item.caption || cardName}
                className="w-full rounded border border-stone-200"
              />
            ) : item.type === "youtube" || item.type === "iframe" ? (
              <iframe
                src={item.url}
                className="w-full aspect-video rounded-2xl border border-stone-200"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={item.caption || "Video"}
              />
            ) : (
              <video
                src={item.url}
                controls
                className="w-full rounded border border-stone-200"
              />
            )}
            {item.caption && (
              <p className="mt-1 text-xs text-stone-500">{item.caption}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}