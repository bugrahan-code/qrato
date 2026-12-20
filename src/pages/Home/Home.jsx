import { useState } from "react";
import { Link } from "react-router-dom";
import urunler from "../../data/urunler.json";
import CardItem from "../../components/card/CardItem";
import QRModal from "../../components/admin/QRModal";
import { takeTokenSavedNotice } from "../../services/github";
import SiteHeader from "../../components/site/SiteHeader";
import SiteFooter from "../../components/site/SiteFooter";
import Karsilastir from "../../components/site/Karsilastir";

export default function Home() {
  const [qrCard, setQrCard] = useState(null);
  const [tokenNotice] = useState(() => takeTokenSavedNotice());

  // CardItem'ın beklediği biçime çevir: özet için Coğrafyası sekmesinin ilk paragrafı, slider için medya
  const cards = urunler.map((u) => ({
    id: u.slug,
    slug: u.slug,
    name: u.name,
    content: (u.sekmeler?.cografyasi ?? "").match(/<p>[\s\S]*?<\/p>/)?.[0] ?? "",
    card_media: u.media ?? [],
  }));
  const loading = false;
  const error = null;

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <SiteHeader />

      <div className="relative max-w-3xl mx-auto px-6 sm:px-16 pt-24 pb-10 sm:py-10">
        {tokenNotice && (
          <div className="mb-8 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
            <p className="text-sm text-emerald-800">
              Düzenleme yetkisi bu tarayıcıya kaydedildi. Artık ürünlerdeki "Düzenle" ile değişiklik yapabilirsin.
            </p>
          </div>
        )}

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
          <div className="space-y-24 sm:space-y-12">
            {cards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                onShowQR={setQrCard}
              />
            ))}
          </div>
        )}

        <Karsilastir />

        <div className="mt-16 text-center">
          <Link
            to="/yeni"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-700 transition-colors shadow-lg shadow-slate-400/30"
          >
            + Yeni İçerik
          </Link>
        </div>
      </div>

      <SiteFooter />

      {qrCard && <QRModal card={qrCard} onClose={() => setQrCard(null)} />}
    </div>
  );
}