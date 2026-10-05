import { Link, useParams } from "react-router-dom";
import { useCard } from "../../hooks/useCard";

export default function CardPage() {
  const { slug } = useParams();
  const { card, media, loading, error } = useCard(slug);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-12">
        <p className="text-stone-500">Yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-12">
        <Link
          to="/"
          className="text-sm text-stone-500 hover:text-stone-900"
        >
          ← Geri
        </Link>
        <p className="mt-6 text-red-600">{error}</p>
      </div>
    );
  }

  if (!card) {
    return null;
  }

  const facts = Array.isArray(card.facts) ? card.facts : [];

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link
        to="/"
        className="inline-block text-sm text-stone-500 hover:text-stone-900"
      >
        ← Geri
      </Link>

      <header className="mt-6 mb-8">
        <h1 className="text-4xl font-semibold tracking-tight text-stone-900">
          {card.name}
        </h1>
        {card.category && (
          <p className="mt-1 text-xs uppercase tracking-wide text-stone-400">
            {card.category}
          </p>
        )}
      </header>

      {card.summary && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Kısa Bilgi
          </h2>
          <p className="text-stone-700">{card.summary}</p>
        </section>
      )}

      {facts.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Biliyor Muydun?
          </h2>
          <ul className="list-disc list-inside space-y-1 text-stone-700">
            {facts.map((fact, i) => (
              <li key={i}>{fact}</li>
            ))}
          </ul>
        </section>
      )}

      {card.details && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Detaylar
          </h2>
          <p className="text-stone-700 whitespace-pre-line">{card.details}</p>
        </section>
      )}

      {media.length > 0 && (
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
                    alt={item.caption || card.name}
                    className="w-full rounded border border-stone-200"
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
      )}
    </div>
  );
}