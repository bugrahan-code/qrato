// Tek bir saha kaydının sayfası (ör. /kayit/IKB-028)
import { Link, useParams } from "react-router-dom";
import kayitlar from "../../data/kayitlar.json";
import urunler from "../../data/urunler.json";
import { uzaklikKm, nf } from "../../utils/stats";
import Banner from "../../components/card/Banner";
import SiteFooter from "../../components/site/SiteFooter";

const tarihYaz = (t) => t.split("-").reverse().join(".");

export default function KayitPage() {
  const { id } = useParams();
  const r = kayitlar.find((x) => x.id === id?.toUpperCase());
  const urun = r && urunler.find((u) => u.slug === r.urun);

  if (!r) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-slate-500">Kayıt bulunamadı.</p>
        <Link to="/" className="text-koyu hover:underline">← Ana sayfa</Link>
      </div>
    );
  }

  const km = uzaklikKm(r.mense_il);
  const satirlar = [
    ["Market", r.market],
    ["Satış noktası", `${r.ilce}, İstanbul`],
    [km == null ? "Menşe ülkesi" : "Menşe ili", r.mense_il],
    ["Menşe ilçesi", r.mense_ilce || "—"],
    ["Menşe ayrıntısı", r.mense_detay || "—"],
    ["Üretim yöntemi", r.yontem],
    ["Gözlem tarihi", tarihYaz(r.tarih)],
    ["Temsili uzaklık", km == null ? "—" : `${nf(km)} km`],
    ["Etiketteki yazı", r.etiket],
  ];

  return (
    <div className="min-h-screen">
      <header className="relative overflow-hidden">
        <Banner />
        <div className="relative max-w-2xl mx-auto px-6 pt-14 pb-10">
          <p className="text-sm tracking-wide text-koyu/80">Ürün kayıt kartı · {r.id}</p>
          <h1
            className="mt-2 text-[clamp(2.75rem,10vw,5rem)] leading-[1] text-gece"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {r.cesit} {urun?.name}
          </h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 pb-10">
        <dl className="divide-y divide-slate-200 border-y border-slate-200">
          {satirlar.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[10rem_1fr] gap-4 py-3 text-[17px]">
              <dt className="text-slate-500">{k}</dt>
              <dd className="text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 rounded-2xl bg-nane/40 px-4 py-3 text-[15px] text-slate-700">
          Bu bilgi {tarihYaz(r.tarih)} tarihli bir saha gözlemidir; raftaki güncel ürün partisinin menşei farklı olabilir.
        </p>

        {urun && (
          <Link
            to={`/kart/${urun.slug}`}
            className="mt-8 inline-flex items-center gap-2 text-koyu hover:underline text-[17px]"
          >
            {urun.name} hakkında her şey →
          </Link>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
