// Ürün sayfasında, Araştırmamız sekmesinin altında: bu ürünün saha kayıtları.
// Varsayılan kapalı; açılınca markete göre gruplu, her kayıt küçük bir bağlantı.
import { Link } from "react-router-dom";
import kayitlar from "../../data/kayitlar.json";

export default function KayitListesi({ slug }) {
  const liste = kayitlar.filter((r) => r.urun === slug);
  if (!liste.length) return null;

  // En sık menşe yazılmaz; yalnız farklı olanlar belirtilir
  const sayac = {};
  for (const r of liste) sayac[r.mense_il] = (sayac[r.mense_il] || 0) + 1;
  const baskin = Object.keys(sayac).sort((a, b) => sayac[b] - sayac[a])[0];

  const gruplar = new Map();
  for (const r of liste) {
    const k = `${r.market} · ${r.ilce}`;
    if (!gruplar.has(k)) gruplar.set(k, []);
    gruplar.get(k).push(r);
  }

  return (
    <details className="group mt-12 border-y border-slate-200">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[17px] text-slate-800 [&::-webkit-details-marker]:hidden">
        <span>Bu ürünün {liste.length} saha kaydını gör</span>
        <span className="text-slate-400 transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="space-y-4 pb-5">
        <p className="text-sm text-slate-500">Menşei yazılmayan kayıtlar {baskin} menşelidir. Bir kayda dokunarak ayrıntısını gör.</p>
        {[...gruplar.entries()].map(([market, kayitlar]) => (
          <div key={market}>
            <div className="mb-1.5 text-sm text-slate-500">{market}</div>
            <div className="flex flex-wrap gap-2">
              {kayitlar.map((r) => (
                <Link
                  key={r.id}
                  to={`/kayit/${r.id}`}
                  className="rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-[14px] text-slate-700 hover:border-deniz hover:text-koyu"
                  title={`${r.id} · ${r.mense_il}`}
                >
                  {r.cesit || r.id}
                  {r.mense_il !== baskin && <span className="text-slate-400"> · {r.mense_il}</span>}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
