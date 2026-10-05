import { useEffect, useState } from "react";
import { getAllCards } from "../services/cardService";

export function useCards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await getAllCards();
        setCards(data ?? []);
      } catch (err) {
        setError(err.message || "Kartlar yüklenemedi.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return { cards, loading, error };
}