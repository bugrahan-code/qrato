// Sekme içeriği: serbest metin (editörde yazılan HTML) + kayıtlardan gelen otomatik bloklar.
// Otomatik: Coğrafyası → menşe haritası, Araştırmamız → sayılar ve çubuk grafikler.
import { nf } from "../../utils/stats";
import OriginMap from "./OriginMap";

function Bars({ rows, max, unit }) {
  return (
    <div className="my-3 space-y-2">
      {rows.map((r, i) => (
        <div
          key={r.ad}
          className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_4.5rem] items-center gap-3 text-[15px]"
        >
          <span className="truncate text-slate-700">{r.ad}</span>
          <span className="h-3 rounded-full bg-nane/50 overflow-hidden">
            <span
              className={"block h-full rounded-full " + (i === 0 ? "bg-koyu" : "bg-deniz")}
              style={{ width: `${Math.max(3, (r.kayit / max) * 100)}%` }}
            />
          </span>
          <span className="tabular-nums text-slate-600 text-right">
            {unit === "yuzde" ? `%${nf(r.yuzde, 1)}` : `${r.kayit} kayıt`}
          </span>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 px-4 py-3">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="text-2xl font-normal text-slate-900" style={{ fontFamily: "var(--font-display)" }}>
        {value}
      </div>
    </div>
  );
}

function BlokBaslik({ children }) {
  return (
    <div className="mt-10 mb-3 text-[2rem] leading-tight text-gece" style={{ fontFamily: "var(--font-display)" }}>
      {children}
    </div>
  );
}

// Araştırmamız: 162 kayıttan otomatik
function Arastirma({ stats }) {
  if (!stats) return <p className="text-slate-500">Bu ürün için henüz saha kaydı yok.</p>;
  return (
    <div className="not-prose mb-8">
      <p className="text-[17px] leading-relaxed text-slate-700">
        Kasım 2026'da {stats.marketSayisi} markette {stats.kayitSayisi} etiket kaydında {stats.menseSayisi} farklı menşe gözlendi.
      </p>
      <div className="my-5 grid grid-cols-2 gap-3">
        <Stat label="Etiket kaydı" value={stats.kayitSayisi} />
        <Stat label="Farklı menşe" value={stats.menseSayisi} />
        <Stat label="Yoğunlaşma (HHI)" value={nf(stats.hhi, 3)} />
        <Stat label="Ort. temsili uzaklık" value={stats.ortKm != null ? `${nf(stats.ortKm)} km` : "—"} />
      </div>
      <BlokBaslik>Menşe dağılımı</BlokBaslik>
      <Bars rows={stats.mense} max={stats.mense[0].kayit} unit="yuzde" />
      {stats.koordinatsiz.length > 0 && (
        <p className="text-sm text-slate-500 italic">
          Ortalama uzaklığa dahil edilmeyen menşe: {stats.koordinatsiz.join(", ")} (konum bilgisi yok).
        </p>
      )}
      <BlokBaslik>Üretim yöntemi</BlokBaslik>
      <Bars rows={stats.yontem} max={stats.yontem[0].kayit} unit="kayit" />
      <BlokBaslik>Gözlenen çeşitler</BlokBaslik>
      <p className="text-[17px] text-slate-700">{stats.cesit.map((c) => `${c.ad} (${c.kayit})`).join(", ")}</p>
    </div>
  );
}

export default function TabContent({ tabId, urun, stats }) {
  const html = urun.sekmeler?.[tabId] ?? "";
  const metin = html && html !== "<p></p>" ? <div dangerouslySetInnerHTML={{ __html: html }} /> : null;

  if (tabId === "arastirmamiz") {
    return (
      <>
        <Arastirma stats={stats} />
        {metin}
      </>
    );
  }

  if (tabId === "cografyasi") {
    return (
      <>
        {metin}
        {stats && (
          <div className="not-prose">
            <BlokBaslik>Temsili menşe bağlantısı</BlokBaslik>
            <OriginMap stats={stats} />
          </div>
        )}
      </>
    );
  }

  return metin ?? <p className="text-slate-500 italic">Bu sekme için henüz içerik eklenmemiş.</p>;
}
