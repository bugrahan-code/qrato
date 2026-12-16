import { useState } from "react";
import { Link } from "react-router-dom";
import { Kabuk, Alt, Ikon } from "../../sofra/components";
import { URUNLER, nf } from "../../sofra/data";

const OLCULER = {
  km: ["Uzaklık", (u) => u.ortalama_temsili_km, (u) => nf(u.ortalama_temsili_km) + " km"],
  mense: ["Menşe sayısı", (u) => u.mense_sayisi, (u) => String(u.mense_sayisi)],
  hhi: ["Yoğunlaşma", (u) => u.hhi, (u) => nf(u.hhi, 3)],
};

export default function KarsilastirSayfasi() {
  const [o, setO] = useState("km");
  const [, al, yaz] = OLCULER[o];
  const sira = [...URUNLER].sort((a, b) => al(b) - al(a));
  const ilk = sira[0].urun, son = sira.at(-1).urun.toLocaleLowerCase("tr");
  const not = {
    km: `${ilk} ortalamada en uzak kaynaklardan, ${son} en yakından geliyor. Muz ortalamasına Ekvator kayıtları dahil değil.`,
    mense: `${ilk} en çok üretim merkeziyle, ${son} en az merkezle bağlantılı.`,
    hhi: `${ilk} kayıtları tek bir ilde en çok toplanan ürün; ${son} en dağınık.`,
  }[o];
  return (
    <Kabuk>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="body">
          <h2 className="name">Ürünleri karşılaştır</h2>
          <p className="sub">{not}</p>
          <div className="tabs" role="tablist">
            {Object.entries(OLCULER).map(([k, v]) => (
              <button key={k} type="button" role="tab" aria-selected={o === k} onClick={() => setO(k)}>{v[0]}</button>
            ))}
          </div>
          <div className="pane">
            {sira.map((u) => (
              <div className="bar" key={u.urun_id}>
                <Link to={`/urun/${u.urun_id}`} style={{ display: "flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
                  <Ikon id={u.urun_id} />{u.urun}
                </Link>
                <i style={{ width: `${Math.max(3, (al(u) / al(sira[0])) * 100)}%` }} />
                <em>{yaz(u)}</em>
              </div>
            ))}
            <p className="small" style={{ marginTop: 12 }}>Ürünlerin kayıt sayısı 8 ile 36 arasında değişiyor; küçük örneklemli ürünlerde değerler daha oynaktır.</p>
          </div>
          <Alt />
        </div>
      </div>
    </Kabuk>
  );
}
