import { Link, useParams } from "react-router-dom";
import { Kabuk, Alt, UrunGorseli, MenseHaritasi } from "../../sofra/components";
import { KAYITLAR, urunBul, tc, nf, yontemAdi, marketAdi, kayitAdi, tarih } from "../../sofra/data";

export default function KayitSayfasi() {
  const { id } = useParams();
  const r = KAYITLAR.find((x) => x.id === id?.toUpperCase());
  if (!r) {
    return (
      <Kabuk>
        <div className="card" style={{ marginTop: 14 }}><div className="body">
          <p>Kayıt bulunamadı.</p><Link className="back" to="/kayitlar">← Kayıtlara dön</Link>
        </div></div>
      </Kabuk>
    );
  }
  const u = urunBul(r.u);
  const [ilce, ...ayrinti] = r.det && r.det !== "Belirtilmemiş" ? r.det.split("/") : ["—"];
  const satirlar = [
    ["Market", marketAdi(r.m)],
    ["Satış noktası", tc(r.ilce) + ", İstanbul"],
    [r.lvl === "ülke" ? "Menşe ülkesi" : "Menşe ili", tc(r.il)],
    ["Menşe ilçesi", tc(ilce)],
    ["Menşe ayrıntısı", ayrinti.length ? tc(ayrinti.join(" / ")) : "—"],
    ["Üretim yöntemi", yontemAdi(r.y)],
    ["Gözlem tarihi", tarih(r.t)],
    ["Temsili uzaklık", r.km != null ? nf(r.km) + " km" : "—"],
    ["Kaynak", `Saha veri tablosu, Excel ${r.satir}. satır`],
  ];
  return (
    <Kabuk>
      <Link className="back noprint" to={`/urun/${u.urun_id}`}>← {u.urun} sayfası</Link>
      <div className="card">
        <UrunGorseli id={u.urun_id} ad={u.urun} />
        <div className="body">
          <p className="sub" style={{ margin: 0 }}>Ürün kayıt kartı · {r.id}</p>
          <h2 className="name">{kayitAdi(r)}</h2>
          <dl className="rows">
            {satirlar.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="warn">{tarih(r.t)} tarihli saha gözlemidir; bugün raftaki ürün başka bir partiden ve başka bir ilden gelmiş olabilir.</div>
          {r.not && <div className="warn"><b>Kontrol notu:</b> {r.not}</div>}
          <MenseHaritasi noktalar={[{ il: r.il, n: 1 }]} />
          <p className="small">
            Bu menşe, araştırmadaki {u.urun.toLocaleLowerCase("tr")} kayıtlarının %{nf(r.pay, 1)}'ini oluşturuyor ({r.n} / {u.kayit_sayisi}).
            Coğrafyası, tarifleri ve saklama önerileri için <Link to={`/urun/${u.urun_id}`}>{u.urun} sayfasına</Link> git.
          </p>
          <Alt />
        </div>
      </div>
    </Kabuk>
  );
}
