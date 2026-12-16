import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Kabuk, Alt, Ikon, UrunGorseli, Cubuklar, MenseHaritasi } from "../../sofra/components";
import { KAYITLAR, TARIFLER, URUNLER, urunBul, tc, nf, yontemAdi } from "../../sofra/data";
import { tabak } from "../../sofra/art";
import { KayitSatiri } from "./KayitlarSayfasi";

const SEKMELER = [
  ["cog", "Coğrafyası"],
  ["ara", "Araştırmamız"],
  ["fay", "Faydaları"],
  ["tar", "Tarifler"],
  ["sak", "Saklama"],
];

function UrunSecici({ secili }) {
  const [acik, setAcik] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!acik) return;
    const disari = (e) => { if (!ref.current?.contains(e.target)) setAcik(false); };
    const esc = (e) => { if (e.key === "Escape") setAcik(false); };
    document.addEventListener("click", disari);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", disari);
      document.removeEventListener("keydown", esc);
    };
  }, [acik]);
  return (
    <div className="dd noprint" ref={ref}>
      <button type="button" aria-haspopup="listbox" aria-expanded={acik} onClick={() => setAcik(!acik)}>
        <Ikon id={secili.urun_id} />
        <span>{secili.urun}</span>
      </button>
      {acik && (
        <ul>
          {URUNLER.map((x) => (
            <li key={x.urun_id}>
              <Link to={`/urun/${x.urun_id}`} aria-current={x === secili ? "page" : undefined} onClick={() => setAcik(false)}>
                <Ikon id={x.urun_id} />
                {x.urun}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function UrunSayfasi() {
  const { id } = useParams();
  const [sekme, setSekme] = useState("cog");
  const u = urunBul(id);
  if (!u) return <Navigate to="/" replace />;

  const kayitlar = KAYITLAR.filter((r) => r.u === u.urun_id);
  const baskin = u.baskin.split(",").map((s) => tc(s.trim())).join(", ");
  const yontem = [...u.yontem].sort((a, b) => b[1] - a[1])[0];
  const ilceler = Object.entries(
    kayitlar
      .filter((r) => r.il === u.dagilim[0].mense)
      .reduce((o, r) => {
        const k = tc((r.det || "").split("/")[0]);
        if (k && k !== "Belirtilmemiş" && k !== "Merkez") o[k] = (o[k] || 0) + 1;
        return o;
      }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map((x) => x[0]);
  const noktalar = u.dagilim.map((d) => ({ il: d.mense, n: d.kayit }));

  return (
    <Kabuk>
      <UrunSecici secili={u} />
      <div className="card">
        <UrunGorseli id={u.urun_id} ad={u.urun} />
        <div className="body">
          <h2 className="name"><Ikon id={u.urun_id} />{u.urun}</h2>
          <p className="sub">Örnek ürün ekranı · Kasım 2026 saha kaydı</p>
          <div className="tabs" role="tablist">
            {SEKMELER.map(([k, ad]) => (
              <button key={k} type="button" role="tab" aria-selected={sekme === k} onClick={() => setSekme(k)}>{ad}</button>
            ))}
          </div>
          <div className="pane" role="tabpanel">
            {sekme === "cog" && (
              <>
                <h4>Yetişme koşulları</h4><p>{u.yetisme_kosullari}</p>
                <h4>Mevsimsellik</h4><p>{u.mevsimsellik}</p>
                <hr />
                <div className="stats">
                  <div><span>Etiketteki baskın üretim yeri</span><b>{baskin}</b></div>
                  <div><span>Üretim yöntemi (en sık)</span><b>{yontemAdi(yontem[0])}</b></div>
                  <div><span>Ortalama temsili uzaklık</span><b>{nf(u.ortalama_temsili_km)} km</b></div>
                  <div><span>Araştırmada {baskin} menşeli</span><b>%{nf(u.baskin_pay_yuzde, 1)}</b></div>
                </div>
                <MenseHaritasi noktalar={noktalar} />
                <h4>Neden {baskin}?</h4><p>{u.cografi_yorum}</p>
                {ilceler.length > 0 && <p className="small">Etiketlerde en sık görülen ilçeler: {ilceler.join(", ")}.</p>}
              </>
            )}
            {sekme === "ara" && (
              <>
                <div className="stats">
                  <div><span>Etiket kaydı</span><b>{u.kayit_sayisi}</b></div>
                  <div><span>Farklı menşe</span><b>{u.mense_sayisi}</b></div>
                  <div><span>Yoğunlaşma indeksi (HHI)</span><b>{nf(u.hhi, 3)}</b></div>
                  <div><span>Ort. yurt içi temsili uzaklık</span><b>{nf(u.ortalama_temsili_km)} km</b></div>
                </div>
                <hr />
                <h4>Menşe dağılımı</h4>
                <Cubuklar satirlar={u.dagilim.map((d) => [tc(d.mense), d.yuzde, "%" + nf(d.yuzde, 1)])} max={u.dagilim[0].yuzde} />
                <h4>Üretim yöntemi</h4>
                <Cubuklar satirlar={u.yontem.map((y) => [yontemAdi(y[0]), y[1], y[1] + " kayıt"])} max={u.kayit_sayisi} />
                <h4>Gözlenen çeşitler</h4>
                <div className="chips">{u.cesit.map((c) => <span key={c[0]}>{tc(c[0].trim())} · {c[1]}</span>)}</div>
                <p className="small" style={{ marginTop: 12 }}>HHI 1'e yaklaştıkça kayıtlar tek bir menşede toplanır. Etiket sayısı satış miktarı değildir.</p>
                <h4>Bu ürünün {kayitlar.length} saha kaydı</h4>
                <div className="list">{kayitlar.map((r) => <KayitSatiri key={r.id} r={r} />)}</div>
              </>
            )}
            {sekme === "fay" && (
              <>
                <h4>Besinsel özellikleri</h4><p>{u.besinsel_bilgiler}</p>
                <p className="small">Kaynak: TürKomp ve Sağlık Bakanlığı. Genel beslenme bilgisidir; tedavi önerisi değildir.</p>
              </>
            )}
            {sekme === "tar" && (
              <>
                <h4>Bu ürünle neler yapabilirsin?</h4>
                {u.tarifler.map((tid, i) => {
                  const t = TARIFLER.find((x) => x.id === tid);
                  if (!t) return null;
                  return (
                    <details className="rec" key={tid}>
                      <summary>
                        <span className="th" dangerouslySetInnerHTML={{ __html: tabak(u.urun_id, i) }} />
                        <span><b>{t.ad}</b><small>{t.mal}</small></span>
                      </summary>
                      <div className="how">
                        <p><b>Hazırlanışı:</b> {t.haz}</p>
                        <p className="small">Alerjen: {t.al}</p>
                      </div>
                    </details>
                  );
                })}
                <p className="small" style={{ marginTop: 10 }}>Hazırlanışı görmek için tarife dokun.</p>
              </>
            )}
            {sekme === "sak" && (
              <>
                <h4>Nasıl saklanmalı?</h4><p>{u.saklama}</p>
                <h4>İsrafı önle</h4><p>{u.israf_onerisi}</p>
                <p className="small">Ürünleri hazırlamadan önce akan içilebilir suyla yıka; sabun veya deterjan kullanma.</p>
              </>
            )}
          </div>
          <Alt />
        </div>
      </div>
    </Kabuk>
  );
}
