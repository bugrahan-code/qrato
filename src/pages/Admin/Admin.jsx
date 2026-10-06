import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useCards } from "../../hooks/useCards";
import {
  createCard,
  updateCard,
  deleteCard,
  addCardMedia,
  getCardMedia,
} from "../../services/cardService";
import AdminCardList from "../../components/admin/AdminCardList";
import CardForm from "../../components/admin/CardForm";
import QRModal from "../../components/admin/QRModal";

export default function Admin() {
  const { logout } = useAuth();
  const { cards, loading, error, refetch } = useCards();

  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [qrCard, setQrCard] = useState(null);

  function openNewForm() {
    setEditingCard(null);
    setFormOpen(true);
  }

  async function openEditForm(card) {
    try {
      const media = await getCardMedia(card.id);
      setEditingCard({
        ...card,
        _existingMedia: media ?? [],
        _onMediaDeleted: (mediaId) => {
          setEditingCard((prev) => ({
            ...prev,
            _existingMedia: prev._existingMedia.filter(
              (m) => m.id !== mediaId
            ),
          }));
        },
      });
    } catch {
      setEditingCard({ ...card, _existingMedia: [] });
    }
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingCard(null);
  }

  async function handleSubmit(payload) {
    const { _stagedMedia = [], ...cardData } = payload;

    let cardId;

    if (editingCard) {
      await updateCard(editingCard.id, cardData);
      cardId = editingCard.id;
    } else {
      const newCard = await createCard(cardData);
      cardId = newCard.id;
    }

    for (const media of _stagedMedia) {
      await addCardMedia(cardId, {
        type: media.type,
        url: media.url,
        caption: media.caption || null,
        position: media.position,
      });
    }

    closeForm();
    refetch();
  }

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
    <div className="max-w-2xl mx-auto px-6 py-12">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
            İçerikler
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {cards.length} içerik
          </p>
        </div>
        <button
          onClick={logout}
          className="text-sm text-stone-500 hover:text-stone-900 transition-colors"
        >
          Çıkış
        </button>
      </header>

      <div className="mb-6">
        <button
          onClick={openNewForm}
          className="inline-block px-4 py-2 bg-stone-900 text-white rounded text-sm font-medium hover:bg-stone-700 transition-colors"
        >
          + Yeni İçerik
        </button>
      </div>

      {loading && (
        <p className="text-sm text-stone-500">Yükleniyor...</p>
      )}

      {error && (
        <p className="text-sm text-red-600">Hata: {error}</p>
      )}

      {!loading && !error && (
        <AdminCardList
          cards={cards}
          onEdit={openEditForm}
          onDelete={handleDelete}
          onShowQR={setQrCard}
        />
      )}

      {formOpen && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-stone-900 mb-4">
            {editingCard ? "İçeriği Düzenle" : "Yeni İçerik"}
          </h2>
          <CardForm
            initialData={editingCard}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </div>
      )}
      {qrCard && <QRModal card={qrCard} onClose={() => setQrCard(null)} />}
    </div>
  );
}