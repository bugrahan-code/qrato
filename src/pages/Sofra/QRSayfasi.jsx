import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Kabuk } from "../../sofra/components";
import { KAYITLAR, URUNLER, PUBLIC_URL, kayitAdi, marketAdi } from "../../sofra/data";

export default function QRSayfasi() {
  const [grup, setGrup] = useState("urun");
  const taban = PUBLIC_URL();
  const ogeler =
    grup === "urun"
      ? URUNLER.map((u) => ({ k: u.urun_id, yol: `/urun/${u.urun_id}`, ad: u.urun, alt: `${u.kayit_sayisi} saha kaydı` }))
      : KAYITLAR.map((r) => ({ k: r.id, yol: `/kayit/${r.id}`, ad: `${r.id} · ${kayitAdi(r)}`, alt: marketAdi(r.m) }));
  return (
    <Kabuk>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="body">
          <h2 className="name">QR kodlar</h2>
          <p className="sub noprint">
            Raf etiketleri için {URUNLER.length} ürün ve {KAYITLAR.length} kayıt kodu. Kodlar {taban} adresine göre üretilir; site yayındaki adresinde açıkken yazdır.
          </p>
          <div className="tabs noprint" role="tablist" style={{ marginBottom: 8 }}>
            <button type="button" role="tab" aria-selected={grup === "urun"} onClick={() => setGrup("urun")}>10 ürün</button>
            <button type="button" role="tab" aria-selected={grup === "kayit"} onClick={() => setGrup("kayit")}>162 kayıt</button>
            <button type="button" className="btn" onClick={() => window.print()}>Yazdır</button>
          </div>
          <div className="qrgrid">
            {ogeler.map((o) => (
              <div className="qr" key={o.k}>
                <QRCodeSVG value={taban + o.yol} size={150} marginSize={2} />
                <b>{o.ad}</b>
                <small>{o.alt}</small>
                <small>{taban + o.yol}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Kabuk>
  );
}
