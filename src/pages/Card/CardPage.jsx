import { Link, useParams } from "react-router-dom";
import { useCard } from "../../hooks/useCard";
import CardMedia from "../../components/card/CardMedia";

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
        <Link to="/" className="text-sm text-stone-500 hover:text-stone-900">
          ← Geri
        </Link>
        <p className="mt-6 text-red-600">{error}</p>
      </div>
    );
  }

  if (!card) {
    return null;
  }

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
      </header>

      {card.content && (
        <section className="mb-8">
          <div
            className="prose prose-stone max-w-none"
            dangerouslySetInnerHTML={{ __html: card.content }}
          />
        </section>
      )}

      <CardMedia media={media} cardName={card.name} />
    </div>
  );
}