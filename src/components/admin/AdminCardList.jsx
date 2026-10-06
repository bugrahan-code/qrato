import { Link } from "react-router-dom";

export default function AdminCardList({ cards, onEdit, onDelete, onShowQR }) {
  if (cards.length === 0) {
    return (
      <p className="text-sm text-stone-500 py-8 text-center">
        Henüz içerik yok. Yukarıdan "Yeni İçerik" ekle.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {cards.map((card) => (
        <li
          key={card.id}
          className="flex items-center justify-between p-4 bg-white border border-stone-200 rounded"
        >
          <div className="min-w-0 flex-1">
            <p className="font-medium text-stone-900 truncate">
              {card.name}
            </p>
            <p className="text-xs text-stone-400 truncate">
              /{card.slug}
            </p>
          </div>

          <div className="flex items-center gap-3 ml-4 shrink-0">
            <button
              onClick={() => onShowQR(card)}
              className="text-xs text-stone-500 hover:text-stone-900 transition-colors"
            >
              QR
            </button>
            <button
              onClick={() => onEdit(card)}
              className="text-xs text-stone-500 hover:text-stone-900 transition-colors"
            >
              Düzenle
            </button>
            <Link
              to={`/kart/${card.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-stone-500 hover:text-stone-900 transition-colors"
            >
              Görüntüle
            </Link>
            <button
              onClick={() => onDelete(card)}
              className="text-xs text-red-600 hover:text-red-800 transition-colors"
            >
              Sil
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}