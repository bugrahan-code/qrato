// Medya yardımcıları.
// Yükleme artık hemen yapılmaz: seçilen dosya için önizleme adresi (blob:) döner,
// dosya "Kaydet"e basılınca GitHub'a yüklenir (bkz. EditPage).

const MAX_MB = 40;
const pending = new Map(); // blob URL -> File

export async function uploadMediaFile(file) {
  if (file.size > MAX_MB * 1024 * 1024) {
    throw new Error(
      `Dosya ${MAX_MB} MB'tan büyük. Büyük videolar için YouTube linki ekle.`
    );
  }
  const url = URL.createObjectURL(file);
  pending.set(url, file);
  return url;
}

// Metin ya da adres içinde geçen, henüz yüklenmemiş dosyalar
export function pendingFilesIn(texts) {
  const all = texts.join("\n");
  return [...pending.entries()].filter(([url]) => all.includes(url));
}

export function forgetPending(url) {
  pending.delete(url);
}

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