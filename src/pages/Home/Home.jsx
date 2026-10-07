import { useState } from "react";
import { Link } from "react-router-dom";
import { useCards } from "../../hooks/useCards";
import { deleteCard } from "../../services/cardService";
import CardItem from "../../components/card/CardItem";
import QRModal from "../../components/admin/QRModal";

export default function Home() {
  const { cards, loading, error, refetch } = useCards();
  const [qrCard, setQrCard] = useState(null);

  async function handleDelete(card) {
    const ok = window.confirm(`"${card.name}" silinsin mi?`);
    if (!ok) return;

    try {
      await deleteCard(card.id);
      refetch();
    } catch (err) {
      alert("Silinemedi: " + err.message);
    }
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-300/20 rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 sm:px-16 pt-24 pb-10 sm:py-10">
        {loading && (
          <p className="text-center text-sm text-slate-500">Yükleniyor...</p>
        )}

        {error && (
          <p className="text-center text-sm text-red-600">Hata: {error}</p>
        )}

        {!loading && !error && cards.length === 0 && (
          <p className="text-center text-sm text-slate-500 py-16">
            Henüz içerik yok.
          </p>
        )}

        {!loading && !error && cards.length > 0 && (
          <div className="space-y-24 sm:space-y-8">
            {cards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                onDelete={handleDelete}
                onShowQR={setQrCard}
              />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/yeni"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-700 transition-colors shadow-lg shadow-slate-400/30"
          >
            + Yeni İçerik
          </Link>
        </div>
      </div>

      {qrCard && <QRModal card={qrCard} onClose={() => setQrCard(null)} />}
    </div>
  );
}