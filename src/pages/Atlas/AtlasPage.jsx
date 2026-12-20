// Gıda Coğrafyası Atlası: 162 saha kaydı tek haritada, ürün / market / yöntem filtreli
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import kayitlar from "../../data/kayitlar.json";
import urunler from "../../data/urunler.json";
import { nf } from "../../utils/stats";
import SiteFooter from "../../components/site/SiteFooter";
import Karsilastir from "../../components/site/Karsilastir";

let veriSozu = null;
const haritaYukle = () => (veriSozu ??= import("../../data/turkiye-harita.json").then((m) => m.default));

const RENK = { gece: "#131b2b", koyu: "#2f4a63", deniz: "#5b91a3", zemin: "#eef3f1" };
const urunAdi = Object.fromEntries(urunler.map((u) => [u.slug, u.name]));
const marketler = [...new Set(kayitlar.map((r) => r.market))].sort((a, b) => a.localeCompare(b, "tr", { numeric: true }));
const yontemler = [...new Set(kayitlar.map((r) => r.yontem))];

function Secim({ etiket, deger, setDeger, secenekler }) {
  return (
    <label className="relative block">
      <span className="mb-1 block text-sm text-slate-500">{etiket}</span>
      <select
        value={deger}
        onChange={(e) => setDeger(e.target.value)}
        className="w-full appearance-none cursor-pointer rounded-full border border-slate-300 bg-white/80 py-2 pl-4 pr-9 text-[15px] text-slate-800 hover:border-deniz focus:outline-none focus:ring-2 focus:ring-nane"
      >
        <option value="">Tümü</option>
        {secenekler.map(([v, ad]) => (
          <option key={v} value={v}>{ad}</option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-3.5 bottom-3 text-slate-500 text-xs">▼</span>
    </label>
  );
}

export default function AtlasPage() {
  const [veri, setVeri] = useState(null);
  const [params] = useSearchParams();
  const geldigi = urunAdi[params.get("urun")] ? params.get("urun") : "";
  const [urun, setUrun] = useState(geldigi);
  const [market, setMarket] = useState("");
  const [yontem, setYontem] = useState("");

  useEffect(() => {
    let iptal = false;
    haritaYukle().then((v) => !iptal && setVeri(v));
    return () => { iptal = true; };
  }, []);

  const secili = useMemo(
    () => kayitlar.filter((r) => (!urun || r.urun === urun) && (!market || r.market === market) && (!yontem || r.yontem === yontem)),
    [urun, market, yontem]
  );

  // Menşe başına kayıt sayısı (çoktan aza)
  const mense = useMemo(() => {
    const m = new Map();
    for (const r of secili) m.set(r.mense_il, (m.get(r.mense_il) || 0) + 1);
    return [...m.entries()].map(([ad, kayit]) => ({ ad, kayit })).sort((a, b) => b.kayit - a.kayit || a.ad.localeCompare(b.ad, "tr"));
  }, [secili]);

  const max = mense[0]?.kayit ?? 1;
  const sayi = Object.fromEntries(mense.map((m) => [m.ad, m.kayit]));
  const iller = veri?.iller;
  const yurtdisi = iller ? mense.filter((m) => !iller[m.ad]) : [];
  const filtreVar = urun || market || yontem;

  return (
    <div className="min-h-screen">
      <header className="max-w-3xl mx-auto px-6 pt-10 sm:pt-14 pb-6">
        {geldigi && (
          <Link to={`/kart/${geldigi}?sekme=arastirmamiz`} className="mb-4 inline-block text-[15px] text-koyu hover:underline">
            ← {urunAdi[geldigi]} · Araştırmamız
          </Link>
        )}
        <h1 className="text-[clamp(2.5rem,8vw,4rem)] leading-[1] text-gece" style={{ fontFamily: "var(--font-display)" }}>
          Menşe haritası
        </h1>
        <p className="mt-3 text-[15px] text-slate-500">162 etiket kaydı · 8 market · Kasım 2026</p>
      </header>

      <main className="max-w-3xl mx-auto px-6 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Secim etiket="Ürün" deger={urun} setDeger={setUrun} secenekler={urunler.map((u) => [u.slug, u.name])} />
          <Secim etiket="Market" deger={market} setDeger={setMarket} secenekler={marketler.map((m) => [m, m])} />
          <Secim etiket="Üretim yöntemi" deger={yontem} setDeger={setYontem} secenekler={yontemler.map((y) => [y, y])} />
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-4">
          <p className="text-[17px] text-slate-800">
            <strong>{secili.length}</strong> kayıt · <strong>{mense.length}</strong> farklı menşe
          </p>
          {filtreVar && (
            <button type="button" onClick={() => { setUrun(""); setMarket(""); setYontem(""); }} className="text-sm text-koyu hover:underline">
              Filtreleri temizle
            </button>
          )}
        </div>

        {/* Harita */}
        <figure className="mt-4">
          {!veri ? (
            <div className="aspect-[16/9] rounded-2xl bg-nane/30" aria-hidden="true" />
          ) : (
            <svg
              viewBox="10 130 1032 470"
              className="w-full h-auto rounded-2xl bg-white border border-slate-200"
              role="img"
              aria-label={`Seçili kayıtların menşe illeri: ${mense.map((m) => `${m.ad} ${m.kayit}`).join(", ")}`}
            >
              {Object.entries(iller).map(([ad, il]) => (
                <path
                  key={ad}
                  d={il.d}
                  fill={ad === "İstanbul" ? RENK.koyu : sayi[ad] ? RENK.deniz : RENK.zemin}
                  fillOpacity={sayi[ad] && ad !== "İstanbul" ? 0.3 + 0.7 * (sayi[ad] / max) : 1}
                  stroke="#ffffff"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                >
                  <title>{sayi[ad] ? `${ad}: ${sayi[ad]} kayıt` : ad}</title>
                </path>
              ))}
              {mense.filter((m) => iller[m.ad] && m.ad !== "İstanbul").map((m) => {
                const [x, y] = iller[m.ad].m;
                const [ix, iy] = iller["İstanbul"].m;
                const dx = ix - x, dy = iy - y, len = Math.hypot(dx, dy) || 1, k = 0.2 * len;
                const cx = (x + ix) / 2 - (dy / len) * k, cy = (y + iy) / 2 + (dx / len) * k;
                return (
                  <path
                    key={"yay-" + m.ad}
                    d={`M${x},${y} Q${cx},${cy} ${ix},${iy}`}
                    fill="none"
                    stroke={RENK.gece}
                    strokeWidth={0.8 + 2.4 * (m.kayit / max)}
                    strokeDasharray="6 5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    opacity={0.35 + 0.5 * (m.kayit / max)}
                  />
                );
              })}
              {mense.filter((m) => iller[m.ad]).map((m) => {
                const [x, y] = iller[m.ad].m;
                return (
                  <g key={m.ad}>
                    <circle cx={x} cy={y} r={4 + 14 * Math.sqrt(m.kayit / max)} fill={RENK.gece} fillOpacity={0.85} stroke="#fff" strokeWidth={1.5} />
                    {m.kayit / max >= 0.25 || mense.length <= 6 ? (
                      <text x={x} y={y + 22 + 14 * Math.sqrt(m.kayit / max)} textAnchor="middle" fontSize={17} fill={RENK.gece} paintOrder="stroke" stroke="#fff" strokeWidth={4} strokeLinejoin="round">
                        {m.ad} · {m.kayit}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {(() => {
                const [x, y] = iller["İstanbul"].m;
                return (
                  <g>
                    <rect x={x - 6} y={y - 6} width={12} height={12} fill="#fff" stroke={RENK.gece} strokeWidth={2} />
                    <text x={x + 12} y={y - 10} fontSize={18} fill={RENK.gece} fontFamily="'DM Serif Display', Georgia, serif">İstanbul</text>
                  </g>
                );
              })()}
            </svg>
          )}
          <figcaption className="mt-2 text-sm text-slate-500">
            Daire büyüdükçe ve çizgi kalınlaştıkça o ilden gelen etiket sayısı artar. Çizgiler kuş uçuşu temsilidir, gerçek nakliye yolu değildir. Etiket sayısı satış miktarı değildir.
            {yurtdisi.length > 0 && ` Yurt dışı menşe: ${yurtdisi.map((m) => `${m.ad} (${m.kayit})`).join(", ")}.`}
          </figcaption>
        </figure>

        {/* Menşe listesi */}
        <section className="mt-10">
          <h2 className="text-[2rem] leading-tight text-gece border-b border-koyu/15 pb-2 mb-4" style={{ fontFamily: "var(--font-display)" }}>
            Menşe illeri
          </h2>
          {mense.length === 0 ? (
            <p className="text-slate-500 italic">Bu seçime uyan kayıt yok.</p>
          ) : (
            <div className="space-y-2">
              {mense.map((m, i) => (
                <div key={m.ad} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_4.5rem] items-center gap-3 text-[15px]">
                  <span className="truncate text-slate-700">{m.ad}</span>
                  <span className="h-3 rounded-full bg-nane/50 overflow-hidden">
                    <span className={"block h-full rounded-full " + (i === 0 ? "bg-koyu" : "bg-deniz")} style={{ width: `${Math.max(3, (m.kayit / max) * 100)}%` }} />
                  </span>
                  <span className="tabular-nums text-slate-600 text-right">%{nf((m.kayit / secili.length) * 100, 1)}</span>
                </div>
              ))}
            </div>
          )}
          {urun && (
            <Link to={`/kart/${urun}?sekme=arastirmamiz`} className="mt-6 inline-block text-koyu hover:underline text-[17px]">
              {urunAdi[urun]} araştırmamıza dön →
            </Link>
          )}
        </section>

        <Karsilastir />
      </main>
      <SiteFooter />
    </div>
  );
}
