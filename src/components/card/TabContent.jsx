// Ürün sekmelerinin sabit şablonu.
// Metinler ürün alanlarından, sayılar ve çubuklar 162 kayıttan gelir.
import { nf } from "../../utils/stats";
import OriginMap from "./OriginMap";

function Bars({ rows, max, unit }) {
  return (
    <div className="not-prose my-4 space-y-2">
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

function Ek({ html }) {
  if (!html) return null;
  return <div className="mt-8" dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function TabContent({ tabId, urun, stats }) {
  const a = urun.alanlar ?? {};
  const ek = urun.ekler?.[tabId] ?? "";
  const baskin = stats?.baskin.join(", ");

  if (tabId === "cografyasi") {
    return (
      <>
        <h3>Yetişme koşulları</h3>
        <p>{a.yetisme}</p>
        <h3>Mevsimsellik</h3>
        <p>{a.mevsimsellik}</p>
        {stats && (
          <>
            <h3>Neden {baskin}?</h3>
            <p>{a.cografi_yorum}</p>
            <p>
              Araştırmamızda baskın menşe: <strong>{baskin}</strong> (%{nf(stats.baskinYuzde, 1)}).
              {stats.ortKm != null && (
                <>
                  {" "}İstanbul'a ortalama temsili uzaklık: <strong>{nf(stats.ortKm)} km</strong>.
                </>
              )}
            </p>
            <h3>Temsili menşe bağlantısı</h3>
            <OriginMap stats={stats} />
          </>
        )}
        <Ek html={ek} />
      </>
    );
  }

  if (tabId === "arastirmamiz") {
    if (!stats) return <p>Bu ürün için henüz saha kaydı yok.</p>;
    return (
      <>
        <p>
          Kasım 2026'da {stats.marketSayisi} markette {stats.kayitSayisi} etiket kaydında{" "}
          {stats.menseSayisi} farklı menşe gözlendi.
        </p>
        <div className="not-prose my-6 grid grid-cols-2 gap-3">
          <Stat label="Etiket kaydı" value={stats.kayitSayisi} />
          <Stat label="Farklı menşe" value={stats.menseSayisi} />
          <Stat label="Yoğunlaşma (HHI)" value={nf(stats.hhi, 3)} />
          <Stat label="Ort. temsili uzaklık" value={stats.ortKm != null ? `${nf(stats.ortKm)} km` : "—"} />
        </div>
        <h3>Menşe dağılımı</h3>
        <Bars rows={stats.mense} max={stats.mense[0].kayit} unit="yuzde" />
        {stats.koordinatsiz.length > 0 && (
          <p className="text-sm">
            <em>
              Ortalama uzaklığa dahil edilmeyen menşe: {stats.koordinatsiz.join(", ")} (konum bilgisi yok).
            </em>
          </p>
        )}
        <h3>Üretim yöntemi</h3>
        <Bars rows={stats.yontem} max={stats.yontem[0].kayit} unit="kayit" />
        <h3>Gözlenen çeşitler</h3>
        <p>{stats.cesit.map((c) => `${c.ad} (${c.kayit})`).join(", ")}</p>
        <p className="text-sm">
          <em>HHI 1'e yaklaştıkça kayıtlar tek bir menşede toplanır. Etiket sayısı satış miktarı değildir.</em>
        </p>
        <Ek html={ek} />
      </>
    );
  }

  if (tabId === "faydalari") {
    return (
      <>
        <h3>Besinsel özellikleri</h3>
        <p>{a.besinsel}</p>
        <p className="text-sm">
          <em>Kaynak: TürKomp ve Sağlık Bakanlığı. Genel beslenme bilgisidir; tedavi önerisi değildir.</em>
        </p>
        <Ek html={ek} />
      </>
    );
  }

  if (tabId === "tarifler") {
    return (
      <>
        {(urun.tarifler ?? []).map((t, i) => (
          <div key={i}>
            <h3>{t.ad}</h3>
            <p><strong>Malzemeler:</strong> {t.malzemeler}</p>
            <p><strong>Hazırlanışı:</strong> {t.hazirlanis}</p>
            {t.alerjen && <p className="text-sm"><em>Alerjen: {t.alerjen}</em></p>}
          </div>
        ))}
        <Ek html={ek} />
      </>
    );
  }

  if (tabId === "saklama") {
    return (
      <>
        <h3>Nasıl saklanmalı?</h3>
        <p>{a.saklama}</p>
        <h3>İsrafı önle</h3>
        <p>{a.israf}</p>
        <p className="text-sm">
          <em>Ürünleri hazırlamadan önce akan içilebilir suyla yıka; sabun veya deterjan kullanma.</em>
        </p>
        <Ek html={ek} />
      </>
    );
  }

  return null;
}
