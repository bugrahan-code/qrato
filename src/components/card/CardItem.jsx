import { Link } from "react-router-dom";

export default function CardItem({ card }) {
  return (
    <Link
      to={`/kart/${card.slug}`}
      className="block p-5 bg-white border border-stone-200 rounded hover:border-stone-400 transition-colors"
    >
      <h3 className="text-xl font-semibold text-stone-900">{card.name}</h3>

      {card.summary && (
        <p className="mt-2 text-sm text-stone-600 line-clamp-2">
          {card.summary}
        </p>
      )}

      <span className="mt-3 inline-block text-xs text-stone-400 uppercase tracking-wide">
        {card.slug}
      </span>
    </Link>
  );
}