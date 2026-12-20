// Ana sayfa: ürünleri ortalama temsili uzaklığa göre karşılaştır
import { Link } from "react-router-dom";
import urunler from "../../data/urunler.json";
import kayitlar from "../../data/kayitlar.json";
import { urunIstatistik, nf } from "../../utils/stats";

export default function Karsilastir() {
  const satirlar = urunler
    .map((u) => ({ u, s: urunIstatistik(kayitlar, u.slug) }))
    .filter((x) => x.s?.ortKm != null)
    .sort((a, b) => b.s.ortKm - a.s.ortKm);
  const max = satirlar[0]?.s.ortKm ?? 1;

  return (
    <section className="mt-24">
      <h2 className="text-[2.25rem] leading-tight text-gece border-b border-koyu/15 pb-2" style={{ fontFamily: "var(--font-display)" }}>
        Ürünleri karşılaştır
      </h2>
      <p className="mt-3 mb-6 text-[17px] text-slate-600">
        Hangi ürün sofrana daha uzaktan geliyor? Yurt içi menşe kayıtlarının İstanbul'a ortalama kuş uçuşu uzaklığı.
      </p>
      <div className="space-y-2.5">
        {satirlar.map(({ u, s }, i) => (
          <Link
            key={u.slug}
            to={`/kart/${u.slug}`}
            className="grid grid-cols-[6.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-[16px] group"
          >
            <span className="text-slate-800 group-hover:text-koyu">{u.name}</span>
            <span className="h-3.5 rounded-full bg-nane/50 overflow-hidden">
              <span
                className={"block h-full rounded-full " + (i === 0 ? "bg-koyu" : "bg-deniz")}
                style={{ width: `${(s.ortKm / max) * 100}%` }}
              />
            </span>
            <span className="tabular-nums text-slate-600 text-right">{nf(s.ortKm)} km</span>
          </Link>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-500 italic">
        İl temsil noktalarından hesaplanan kuş uçuşu uzaklıktır; gerçek nakliye yolu değildir. Ekvator gibi yurt dışı menşeler hesaba katılmadı.
      </p>
      <Link to="/atlas" className="mt-8 inline-flex items-center gap-2 text-[17px] text-koyu hover:underline">
        Tüm kayıtları haritada keşfet: Gıda Coğrafyası Atlası →
      </Link>
    </section>
  );
}
