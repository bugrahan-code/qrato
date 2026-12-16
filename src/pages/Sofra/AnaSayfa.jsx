import { Link } from "react-router-dom";
import { Kabuk, Alt } from "../../sofra/components";
import { URUNLER, nf } from "../../sofra/data";
import { sahne } from "../../sofra/art";

export default function AnaSayfa() {
  return (
    <Kabuk>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="body">
          <h2 className="name">Bir ürün seç</h2>
          <p className="sub">
            İstanbul'daki 8 markette 10 ürünün 162 etiketini inceledik. Sofrandaki ürünün nereden geldiğini, nasıl yetiştiğini ve
            nasıl değerlendirebileceğini keşfet.
          </p>
          <div className="grid10">
            {URUNLER.map((u) => (
              <Link key={u.urun_id} to={`/urun/${u.urun_id}`}>
                <div dangerouslySetInnerHTML={{ __html: sahne(u.urun_id, u.urun) }} />
                <b>{u.urun}</b>
                <small>{u.kayit_sayisi} kayıt · {nf(u.ortalama_temsili_km)} km</small>
              </Link>
            ))}
          </div>
          <Alt />
        </div>
      </div>
    </Kabuk>
  );
}
