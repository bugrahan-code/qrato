// Sekme içeriği: editörde yazılan serbest metin.
// İçindeki <div data-veri="..."></div> işaretleri kayıtlardan gelen canlı veri kutularıyla değiştirilir.
import DataBlock from "./DataBlock";
import { parcala } from "../../utils/veri";

export default function TabContent({ tabId, urun, stats }) {
  const html = urun.sekmeler?.[tabId] ?? "";
  if (!html || html === "<p></p>") {
    return <p className="text-slate-500 italic">Bu sekme için henüz içerik eklenmemiş.</p>;
  }
  return parcala(html).map((p, i) =>
    p.veri ? (
      <DataBlock key={i} tur={p.veri} stats={stats} />
    ) : (
      <div key={i} dangerouslySetInnerHTML={{ __html: p.html }} />
    )
  );
}
