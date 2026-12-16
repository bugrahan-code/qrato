import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createCard,
  updateCard,
  addCardMedia,
  getCardBySlug,
  getCardMedia,
} from "../../services/cardService";
import CardForm from "../../components/admin/CardForm";

export default function EditPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const isNew = !slug;

  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isNew) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        setLoading(true);
        const data = await getCardBySlug(slug);
        if (!data) {
          setError("İçerik bulunamadı.");
        } else {
          const media = await getCardMedia(data.id);
          setCard({ ...data, _existingMedia: media ?? [] });
        }
      } catch (err) {
        setError(err.message || "İçerik yüklenemedi.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug, isNew]);

  function handleMediaDeleted(mediaId) {
    setCard((prev) => ({
      ...prev,
      _existingMedia: prev._existingMedia.filter((m) => m.id !== mediaId),
    }));
  }

  async function handleSubmit(payload) {
    const { _stagedMedia = [], ...cardData } = payload;

    let cardId;

    if (isNew) {
      const newCard = await createCard(cardData);
      cardId = newCard.id;
    } else {
      await updateCard(card.id, cardData);
      cardId = card.id;
    }

    // Mevcut medya sayısını bul → yeni medya buradan devam etsin
    let existingCount = 0;
    try {
      const existing = await getCardMedia(cardId);
      existingCount = existing?.length ?? 0;
    } catch {
      existingCount = 0;
    }

    // Staged medyaları sırayla ekle
    for (let i = 0; i < _stagedMedia.length; i++) {
      const media = _stagedMedia[i];
      await addCardMedia(cardId, {
        type: media.type,
        url: media.url,
        caption: media.caption || null,
        position: existingCount + i,
      });
    }

    navigate("/yonetim");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen max-w-3xl mx-auto px-6 py-12">
        <Link
          to="/yonetim"
          className="text-sm text-slate-500 hover:text-slate-900"
        >
          ← Geri
        </Link>
        <p className="mt-6 text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <Link
          to="/yonetim"
          className="inline-block text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors"
        >
          ← Geri
        </Link>

        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 mb-8">
          {isNew ? "Yeni İçerik" : "İçeriği Düzenle"}
        </h1>

        <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/60 p-6 md:p-8">
          <CardForm
            initialData={card}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/yonetim")}
            onMediaDeleted={handleMediaDeleted}
          />
        </div>
      </div>
    </div>
  );
}