// Ürün sayfasında, Araştırmamız sekmesinin altında: bu ürünün saha kayıtları
import { Link } from "react-router-dom";
import kayitlar from "../../data/kayitlar.json";

export default function KayitListesi({ slug }) {
  const liste = kayitlar.filter((r) => r.urun === slug);
  if (!liste.length) return null;
  return (
    <section className="mt-12">
      <h3 className="text-[2rem] leading-tight text-gece border-b border-koyu/15 pb-2 mb-4" style={{ fontFamily: "var(--font-display)" }}>
        Saha kayıtları
      </h3>
      <p className="text-[15px] text-slate-600 mb-4">Her etiket kaydının kendi sayfası var. Birine dokunarak ayrıntısını gör.</p>
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        {liste.map((r) => (
          <li key={r.id}>
            <Link to={`/kayit/${r.id}`} className="grid grid-cols-[5.5rem_1fr_auto] gap-3 py-2.5 text-[15px] hover:bg-white/60">
              <span className="tabular-nums text-slate-500">{r.id}</span>
              <span className="truncate text-slate-800">{r.cesit} · {r.market}, {r.ilce}</span>
              <span className="text-slate-600">{r.mense_il}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
