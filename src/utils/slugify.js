// Türkçe karakterleri İngilizce karşılıklarına çevirip slug üretir
export function slugify(text) {
  const map = {
    ç: "c", Ç: "c",
    ğ: "g", Ğ: "g",
    ı: "i", İ: "i",
    ö: "o", Ö: "o",
    ş: "s", Ş: "s",
    ü: "u", Ü: "u",
  };

  return text
    .toString()
    .trim()
    .split("")
    .map((char) => map[char] ?? char)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // özel karakterleri sil
    .replace(/\s+/g, "-")          // boşlukları tireye çevir
    .replace(/-+/g, "-")            // çoklu tireyi teke indir
    .replace(/^-|-$/g, "");         // baş/son tireyi sil
}