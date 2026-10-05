import { supabase } from "./supabase";

export async function getAllCards() {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}


export async function getCardBySlug(slug) {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return data;
}


export async function getCardMedia(cardId) {
  const { data, error } = await supabase
    .from("card_media")
    .select("*")
    .eq("card_id", cardId)
    .order("position", { ascending: true });

  if (error) throw error;
  return data;
}