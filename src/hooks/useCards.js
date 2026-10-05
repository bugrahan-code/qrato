import { useCallback, useEffect, useState } from "react";
import { getAllCards } from "../services/cardService";

export function useCards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllCards();
      setCards(data ?? []);
    } catch (err) {
      setError(err.message || "İçerikler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { cards, loading, error, refetch: load };
}