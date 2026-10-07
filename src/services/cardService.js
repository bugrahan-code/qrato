import { supabase } from "./supabase";

// ============================================
// KART İŞLEMLERİ
// ============================================

// Tüm kartları getir (en yeni önce)
export async function getAllCards() {
  const { data, error } = await supabase
    .from("cards")
    .select(`
      *,
      card_media (id, type, url, position, created_at)
    `)
    .order("created_at", { ascending: false })
    .order("position", {
      referencedTable: "card_media",
      ascending: true,
    });

  if (error) throw error;

  // Client tarafında da garantiye al
  return (data ?? []).map((card) => ({
    ...card,
    card_media: (card.card_media ?? []).sort(
      (a, b) => (a.position ?? 0) - (b.position ?? 0)
    ),
  }));
}

// Slug'a göre tek kart getir
export async function getCardBySlug(slug) {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// Yeni kart oluştur
export async function createCard(cardData) {
  const { data, error } = await supabase
    .from("cards")
    .insert(cardData)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Kartı güncelle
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

// Kartı sil
export async function deleteCard(id) {
  const { error } = await supabase.from("cards").delete().eq("id", id);
  if (error) throw error;
}

// ============================================
// MEDYA İŞLEMLERİ
// ============================================

// Kartın medyalarını getir — position'a göre SIRALI
export async function getCardMedia(cardId) {
  const { data, error } = await supabase
    .from("card_media")
    .select("*")
    .eq("card_id", cardId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

// Dosyayı Storage'a yükle, public URL dön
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

// Karta medya ekle
export async function addCardMedia(cardId, media) {
  const { data, error } = await supabase
    .from("card_media")
    .insert({ card_id: cardId, ...media })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Medya bilgilerini güncelle (caption, position vs)
export async function updateCardMedia(mediaId, updates) {
  const { data, error } = await supabase
    .from("card_media")
    .update(updates)
    .eq("id", mediaId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Medyayı sil (hem tablodan hem Storage'dan)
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
    // Storage silme başarısız olsa bile tablodan silindi
  }
}



// YouTube linkini embed formatına çevir
// ============================================
// URL YARDIMCILARI
// ============================================

// YouTube → embed
export function toYouTubeEmbed(url) {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (!match) return null;
  return `https://www.youtube-nocookie.com/embed/${match[1]}`;
}

// Vimeo → embed
export function toVimeoEmbed(url) {
  if (!url) return null;
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (!match) return null;
  return `https://player.vimeo.com/video/${match[1]}`;
}

// URL tipini algıla
// URL tipini algıla
export function detectMediaType(url) {
  if (!url) return "image";

  // 1. YouTube
  if (toYouTubeEmbed(url)) return "youtube";

  // 2. Vimeo
  if (toVimeoEmbed(url)) return "iframe";

  // 3. Embed URL'leri
  const lower = url.toLowerCase();
  if (
    lower.includes("/embed/") ||
    lower.includes("player.vimeo") ||
    lower.includes("dailymotion.com/embed") ||
    lower.includes("spotify.com/embed")
  ) {
    return "iframe";
  }

  // Query string ve hash'i at, sadece path'e bak
  const cleanUrl = lower.split("?")[0].split("#")[0];

  // 4. Video uzantıları
  if (
    cleanUrl.endsWith(".mp4") ||
    cleanUrl.endsWith(".webm") ||
    cleanUrl.endsWith(".mov") ||
    cleanUrl.endsWith(".m4v") ||
    cleanUrl.endsWith(".ogv")
  ) {
    return "video";
  }

  // 5. Görsel uzantıları
  if (
    cleanUrl.endsWith(".jpg") ||
    cleanUrl.endsWith(".jpeg") ||
    cleanUrl.endsWith(".png") ||
    cleanUrl.endsWith(".gif") ||
    cleanUrl.endsWith(".webp") ||
    cleanUrl.endsWith(".svg") ||
    cleanUrl.endsWith(".avif") ||
    cleanUrl.endsWith(".bmp") ||
    cleanUrl.endsWith(".tiff")
  ) {
    return "image";
  }

  // 6. URL içinde görsel ipuçları varsa
  if (
    lower.includes(".jpg") ||
    lower.includes(".jpeg") ||
    lower.includes(".png") ||
    lower.includes(".webp") ||
    lower.includes("/image") ||
    lower.includes("/img/") ||
    lower.includes("/photo") ||
    lower.includes("/resim") ||
    lower.includes("/media/")
  ) {
    return "image";
  }

  // 7. URL içinde video ipuçları varsa
  if (
    lower.includes(".mp4") ||
    lower.includes("/video/") ||
    lower.includes("/vid/")
  ) {
    return "video";
  }

  // 8. Bilinmeyen → link
  return "link";
}

// URL'yi uygun embed formuna çevir
export function normalizeMediaUrl(url) {
  const type = detectMediaType(url);
  if (type === "youtube") return toYouTubeEmbed(url);
  if (type === "iframe") return toVimeoEmbed(url) || url;
  return url;
}