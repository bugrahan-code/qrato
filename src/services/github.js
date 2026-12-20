// Düzenleme sayfasının veri okuma/yazma katmanı.
// GitHub'a tarayıcı doğrudan gitmez: istekler sitenin kendi sunucu fonksiyonuna
// (/api/icerik, Cloudflare Pages Function) gider. GitHub anahtarı orada gizli durur.
// Tarayıcıda yalnızca "düzenleme anahtarı" saklanır; o da özel bağlantıyla
// (site/#anahtar=...) bir kez gelir, kimse elle bir şey yazmaz.

const ANAHTAR = "qrato_duzenleme_anahtari";
const API = "/api/icerik";

export const MEDIA_DIR = "public/urunler";

export function getAnahtar() {
  try {
    return localStorage.getItem(ANAHTAR) || "";
  } catch {
    return "";
  }
}

export function setAnahtar(deger) {
  try {
    if (deger) localStorage.setItem(ANAHTAR, deger.trim());
    else localStorage.removeItem(ANAHTAR);
  } catch {
    // Depolama kapalıysa düzenleme bu tarayıcıda açılamaz
  }
}

async function istek(options = {}) {
  const res = await fetch(API, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Duzenleme-Anahtari": getAnahtar(),
      ...(options.headers || {}),
    },
  });
  let govde = null;
  try {
    govde = await res.json();
  } catch {
    // gövde yok
  }
  if (!res.ok) {
    if (res.status === 401) throw new Error("Bu tarayıcıda düzenleme izni yok. Sana verilen özel bağlantıyı bir kez aç.");
    if (res.status === 409) throw new Error("İçerik bu arada değişmiş. Sayfayı yenileyip tekrar dene.");
    if (res.status === 404 && !govde) throw new Error("Kaydetme servisi bulunamadı (site Cloudflare'de mi çalışıyor?).");
    throw new Error(govde?.hata || `Kaydedilemedi (${res.status}).`);
  }
  return govde;
}

// Güncel ürün listesini oku (GitHub'daki en son hâli)
export async function urunleriOku() {
  return (await istek()).urunler;
}

function dosyaBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = () => reject(new Error("Dosya okunamadı."));
    r.readAsDataURL(file);
  });
}

// Ürünü kaydet. Yeni dosyalar ve ürün metni tek seferde, tek yayınla yazılır.
// dosyalar: [{ ad: "biber-123.jpg", file: File }]
export async function urunKaydet({ eskiSlug, urun, dosyalar = [] }) {
  const gonder = [];
  for (const d of dosyalar) gonder.push({ ad: d.ad, icerik: await dosyaBase64(d.file) });
  return istek({ method: "POST", body: JSON.stringify({ islem: "kaydet", eskiSlug, urun, dosyalar: gonder }) });
}

export async function urunSil(slug) {
  return istek({ method: "POST", body: JSON.stringify({ islem: "sil", eskiSlug: slug }) });
}

// Özel bağlantı: site/#anahtar=... açılınca anahtar bu tarayıcıya kaydedilir
// ve adres çubuğundan hemen silinir. (# sonrası sunucuya gitmez.)
export function consumeAnahtarFromUrl() {
  const m = window.location.hash.match(/(?:^#|&)anahtar=([^&]+)/);
  if (!m) return false;
  setAnahtar(decodeURIComponent(m[1]));
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  try {
    sessionStorage.setItem("qrato_anahtar_kaydedildi", "1");
  } catch {
    // yalnızca bilgi mesajı için
  }
  return true;
}

export function takeAnahtarSavedNotice() {
  try {
    const v = sessionStorage.getItem("qrato_anahtar_kaydedildi");
    sessionStorage.removeItem("qrato_anahtar_kaydedildi");
    return Boolean(v);
  } catch {
    return false;
  }
}
