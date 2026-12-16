// Veri kutusu türleri ve HTML içindeki işaretlerin ayrıştırılması

export const VERI_TURLERI = [
  { id: "ozet", title: "Özet cümlesi" },
  { id: "sayilar", title: "Sayı kutuları" },
  { id: "mense", title: "Menşe dağılımı" },
  { id: "yontem", title: "Üretim yöntemi" },
  { id: "cesit", title: "Gözlenen çeşitler" },
  { id: "harita", title: "Menşe haritası" },
];

// HTML'i veri kutusu işaretlerinden böl: [{html}, {veri:"mense"}, {html}, ...]
const ISARET = /<div data-veri="([a-z]+)"(?:\s[^>]*)?><\/div>/g;
export function parcala(html) {
  const out = [];
  let son = 0;
  for (const m of html.matchAll(ISARET)) {
    if (m.index > son) out.push({ html: html.slice(son, m.index) });
    out.push({ veri: m[1] });
    son = m.index + m[0].length;
  }
  if (son < html.length) out.push({ html: html.slice(son) });
  return out;
}
