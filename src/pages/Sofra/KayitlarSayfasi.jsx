import { Link, useSearchParams } from "react-router-dom";
import { Kabuk, Alt, Ikon } from "../../sofra/components";
import { KAYITLAR, URUNLER, urunBul, tc, kayitAdi, marketAdi } from "../../sofra/data";

export function KayitSatiri({ r }) {
  return (
    <Link to={`/kayit/${r.id}`}>
      <Ikon id={r.u} />
      <span>
        {kayitAdi(r)}
        <br />
        <small>
          {tc(r.ham.split("/")[0])} · {marketAdi(r.m)}
          {r.not && <> · <span className="flag">kontrol</span></>}
        </small>
      </span>
      <code>{r.id}</code>
    </Link>
  );
}

const MARKETLER = [...new Set(KAYITLAR.map((r) => r.m))].sort((a, b) => parseInt(a.slice(7)) - parseInt(b.slice(7)));

export default function KayitlarSayfasi() {
  const [sp, setSp] = useSearchParams();
  const f = { u: sp.get("urun") || "", m: sp.get("market") || "", q: sp.get("ara") || "" };
  const ayarla = (k, v) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v); else n.delete(k);
    setSp(n, { replace: true });
  };
  const q = f.q.toLocaleLowerCase("tr").trim();
  const liste = KAYITLAR.filter(
    (r) =>
      (!f.u || r.u === f.u) &&
      (!f.m || r.m === f.m) &&
      (!q || [r.id, r.ham, r.c, r.ilce, urunBul(r.u).urun].join(" ").toLocaleLowerCase("tr").includes(q))
  );
  return (
    <Kabuk>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="body">
          <h2 className="name">162 saha kaydı</h2>
          <p className="sub">Her kaydın kendi karekod sayfası var. Ürüne veya markete göre süz, kimlik ya da menşe ara.</p>
          <div className="filters">
            <select id="f-urun" aria-label="Ürün" value={f.u} onChange={(e) => ayarla("urun", e.target.value)}>
              <option value="">Tüm ürünler</option>
              {URUNLER.map((u) => <option key={u.urun_id} value={u.urun_id}>{u.urun}</option>)}
            </select>
            <select id="f-market" aria-label="Market" value={f.m} onChange={(e) => ayarla("market", e.target.value)}>
              <option value="">Tüm marketler</option>
              {MARKETLER.map((m) => <option key={m} value={m}>{marketAdi(m)}</option>)}
            </select>
            <input id="f-ara" type="search" aria-label="Ara" placeholder="IKB-028, Elmalı, Konya…" value={f.q} onChange={(e) => ayarla("ara", e.target.value)} />
          </div>
          <p className="small">{liste.length} kayıt</p>
          <div className="list">
            {liste.length ? liste.map((r) => <KayitSatiri key={r.id} r={r} />) : <p>Eşleşen kayıt yok.</p>}
          </div>
          <Alt />
        </div>
      </div>
    </Kabuk>
  );
}
