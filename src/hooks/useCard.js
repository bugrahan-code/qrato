import { useEffect, useState } from "react";
import { getCardBySlug, getCardMedia } from "../services/cardService";

export function useCard(slug) {
  const [card, setCard] = useState(null);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);

        const cardData = await getCardBySlug(slug);

        if (!cardData) {
          setError("İçerik bulunamadı.");
          setCard(null);
          setMedia([]);
          return;
        }

        const mediaData = await getCardMedia(cardData.id);

        setCard(cardData);
        setMedia(mediaData ?? []);
      } catch (err) {
        setError(err.message || "İçerik yüklenemedi.");
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      load();
    } else {
      setLoading(false);
    }
  }, [slug]);

  return { card, media, loading, error };
}