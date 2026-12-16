// Ürün istatistikleri — hepsi 162 saha kaydından hesaplanır
import ILLER from "../data/iller.json";

const R = 6371; // km

// İl temsil noktası ile İstanbul temsil noktası arası kuş uçuşu (haversine)
export function uzaklikKm(il) {
  const k = ILLER.iller[il] ?? (il === "İstanbul" ? ILLER.istanbul : null);
  if (!k) return null;
  const [a1, b1] = ILLER.istanbul.map((x) => (x * Math.PI) / 180);
  const [a2, b2] = k.map((x) => (x * Math.PI) / 180);
  const h =
    Math.sin((a2 - a1) / 2) ** 2 +
    Math.cos(a1) * Math.cos(a2) * Math.sin((b2 - b1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function say(list, key) {
  const m = new Map();
  for (const r of list) {
    const k = r[key] || "Belirtilmemiş";
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()]
    .map(([ad, kayit]) => ({ ad, kayit, yuzde: (kayit / list.length) * 100 }))
    .sort((a, b) => b.kayit - a.kayit || a.ad.localeCompare(b.ad, "tr"));
}

export function urunIstatistik(kayitlar, slug) {
  const k = kayitlar.filter((r) => r.urun === slug);
  const n = k.length;
  if (!n) return null;

  const mense = say(k, "mense_il");
  const enCok = mense[0].kayit;
  const baskin = mense.filter((m) => m.kayit === enCok).map((m) => m.ad);

  const kmler = k.map((r) => uzaklikKm(r.mense_il)).filter((x) => x != null);
  const ortKm = kmler.length
    ? Math.round(kmler.reduce((a, b) => a + b, 0) / kmler.length)
    : null;

  return {
    kayitSayisi: n,
    marketSayisi: new Set(k.map((r) => r.market)).size,
    menseSayisi: mense.length,
    mense,
    baskin,
    baskinYuzde: (enCok / n) * 100,
    hhi: mense.reduce((s, m) => s + (m.kayit / n) ** 2, 0),
    ortKm,
    kmKayitSayisi: kmler.length,
    koordinatsiz: [...new Set(k.filter((r) => uzaklikKm(r.mense_il) == null).map((r) => r.mense_il))],
    yontem: say(k, "yontem"),
    cesit: say(k, "cesit"),
  };
}

export const nf = (x, d = 0) =>
  Number(x).toLocaleString("tr-TR", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
