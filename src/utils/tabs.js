// Her ürün sayfasında bulunan sabit sekmeler
export const TABS = [
  { id: "cografyasi", title: "Coğrafyası" },
  { id: "arastirmamiz", title: "Araştırmamız" },
  { id: "faydalari", title: "Faydaları" },
  { id: "tarifler", title: "Tarifler" },
  { id: "saklama", title: "Saklama" },
];

// Eski düzenleme formu için (4b adımında kaldırılacak)
export const DEFAULT_TABS = TABS.map((t) => ({ ...t, content: "" }));
