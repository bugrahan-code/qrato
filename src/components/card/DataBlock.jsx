// Saha kayıtlarından otomatik gelen veri kutuları.
// Metin içinde <div data-veri="tür"></div> olarak durur; sayfada ve editörde canlı çizilir.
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

export default function DataBlock({ tur, stats }) {
  if (!stats) {
    return <p className="not-prose my-3 text-slate-500 italic">Bu ürün için henüz saha kaydı yok.</p>;
  }
  const govde = (() => {
    switch (tur) {
      case "ozet":
        return (
          <p className="text-[17px] leading-relaxed text-slate-700">
            Kasım 2026'da {stats.marketSayisi} markette {stats.kayitSayisi} etiket kaydında {stats.menseSayisi} farklı menşe gözlendi.
          </p>
        );
      case "sayilar":
        return (
          <div className="my-5 grid grid-cols-2 gap-3">
            <Stat label="Etiket kaydı" value={stats.kayitSayisi} />
            <Stat label="Farklı menşe" value={stats.menseSayisi} />
            <Stat label="Yoğunlaşma (HHI)" value={nf(stats.hhi, 3)} />
            <Stat label="Ort. temsili uzaklık" value={stats.ortKm != null ? `${nf(stats.ortKm)} km` : "—"} />
          </div>
        );
      case "mense":
        return (
          <>
            <Bars rows={stats.mense} max={stats.mense[0].kayit} unit="yuzde" />
            {stats.koordinatsiz.length > 0 && (
              <p className="text-sm text-slate-500 italic">
                Ortalama uzaklığa dahil edilmeyen menşe: {stats.koordinatsiz.join(", ")} (konum bilgisi yok).
              </p>
            )}
          </>
        );
      case "yontem":
        return <Bars rows={stats.yontem} max={stats.yontem[0].kayit} unit="kayit" />;
      case "cesit":
        return <p className="text-[17px] text-slate-700">{stats.cesit.map((c) => `${c.ad} (${c.kayit})`).join(", ")}</p>;
      case "harita":
        return <OriginMap stats={stats} />;
      default:
        return null;
    }
  })();
  return <div className="not-prose my-4">{govde}</div>;
}
