import D from "../data/sofra.json";

export const URUNLER = D.urunler;
export const KAYITLAR = D.kayitlar;
export const TARIFLER = D.tarifler;
export const KAYNAKLAR = D.kaynaklar;
export const IST = [41.269, 28.497];

export const urunBul = (id) => URUNLER.find((u) => u.urun_id === id);

// İl adı → koordinat (kayıtlardan)
export const KOORD = {};
KAYITLAR.forEach((r) => {
  if (r.lat != null) KOORD[r.il] = [r.lat, r.lon];
});

// BÜYÜK HARF → Başlık Harfi (Türkçe)
export const tc = (s) =>
  String(s ?? "")
    .toLocaleLowerCase("tr")
    .replace(/(^|[\s/(])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase("tr"));

export const nf = (x, d = 0) =>
  Number(x).toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });

export const yontemAdi = (y) =>
  y.replace("Geleneksel-konvansiyonel tarım", "Geleneksel tarım");

export const marketAdi = (m) => m.replace("MARKET", "Market");

export const kayitAdi = (r) => {
  const u = urunBul(r.u);
  return r.c === "Belirtilmemiş"
    ? u.urun
    : tc(r.c) + " " + u.urun.toLocaleLowerCase("tr");
};

export const tarih = (t) => {
  const [y, m, d] = t.split("-");
  return `${d}.${m}.${y}`;
};

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );

export const PUBLIC_URL = () =>
  (import.meta.env.VITE_PUBLIC_URL || window.location.origin).replace(/\/$/, "");
