import { useCards } from "../../hooks/useCards";
import CardItem from "../../components/card/CardItem";

export default function Home() {
  const { cards, loading, error } = useCards();

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <header className="mb-8">
        <h1 className="text-4xl font-semibold tracking-tight text-stone-900">
          QRATO
        </h1>
        <p className="mt-2 text-stone-600">QR Ürün Bilgi Sistemi</p>
      </header>

      {loading && (
        <p className="text-stone-500">Yükleniyor...</p>
      )}

      {error && (
        <p className="text-red-600">Hata: {error}</p>
      )}

      {!loading && !error && cards.length === 0 && (
        <p className="text-stone-500">
          Henüz kart yok. Admin panelinden ekleyebilirsin.
        </p>
      )}

      {!loading && !error && cards.length > 0 && (
        <ul className="space-y-3">
          {cards.map((card) => (
            <li key={card.id}>
              <CardItem card={card} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}