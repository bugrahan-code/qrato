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

export async function createCard(cardData) {
  const { data, error } = await supabase
    .from("cards")
    .insert(cardData)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCard(id, cardData) {
  const { data, error } = await supabase
    .from("cards")
    .update(cardData)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCard(id) {
  const { error } = await supabase.from("cards").delete().eq("id", id);
  if (error) throw error;
}


export async function uploadMediaFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `uploads/${filename}`;

  const { error: uploadError } = await supabase.storage
    .from("card-media")
    .upload(path, file);

  if (uploadError) throw uploadError;

  const {
    data: { publicUrl },
  } = supabase.storage.from("card-media").getPublicUrl(path);

  return publicUrl;
}


export async function addCardMedia(cardId, media) {
  const { data, error } = await supabase
    .from("card_media")
    .insert({ card_id: cardId, ...media })
    .select()
    .single();

  if (error) throw error;
  return data;
}


export async function deleteCardMedia(mediaId, url) {
  const { error } = await supabase
    .from("card_media")
    .delete()
    .eq("id", mediaId);

  if (error) throw error;

  try {
    const path = url.split("/card-media/")[1];
    if (path) {
      await supabase.storage.from("card-media").remove([path]);
    }
  } catch {
    
  }
}
