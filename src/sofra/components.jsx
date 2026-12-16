import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ART, sahne } from "./art";
import { IST, KOORD, esc, tc } from "./data";
import { getCardBySlug, getCardMedia } from "../services/cardService";
import "../styles/sofra.css";

export function Ikon({ id }) {
  return (
    <svg className="ic" viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[id] }} />
  );
}

// Ürün görseli: yönetim panelinde "urun-<id>" kartına yüklenmiş ilk fotoğraf, yoksa çizim
export function UrunGorseli({ id, ad }) {
  const [foto, setFoto] = useState(null);
  useEffect(() => {
    let iptal = false;
    (async () => {
      try {
        const kart = await getCardBySlug(`urun-${id}`);
        if (!kart) return;
        const medya = await getCardMedia(kart.id);
        const ilk = medya.find((m) => m.type === "image");
        if (ilk && !iptal) setFoto({ id, url: ilk.url, caption: ilk.caption });
      } catch {
        // Supabase yoksa ya da erişilemezse çizim gösterilir
      }
    })();
    return () => {
      iptal = true;
    };
  }, [id]);

  const f = foto?.id === id ? foto : null;
  return (
    <div className="pic">
      {f ? (
        <img src={f.url} alt={f.caption || ad} />
      ) : (
        <div dangerouslySetInnerHTML={{ __html: sahne(id, esc(ad)) }} />
      )}
      <span>{f ? f.caption || "Fotoğraf" : "Çizim · prototip görseli"}</span>
    </div>
  );
}

export function Kabuk({ children }) {
  const { pathname } = useLocation();
  const aktif = (re) => (re.test(pathname) ? "active" : "");
  return (
    <div className="sofra">
      <div className="shell">
        <Link to="/" className="hero">
          <small>İstanbul'u kim besliyor?</small>
          <h1>Soframın Coğrafyası</h1>
          <p>Topraktan sofraya</p>
        </Link>
        <nav className="noprint">
          <Link to="/" className={aktif(/^\/(urun\/|$)/)}>Ürünler</Link>
          <Link to="/kayitlar" className={aktif(/^\/kayit/)}>162 kayıt</Link>
          <Link to="/karsilastir" className={aktif(/^\/karsilastir/)}>Karşılaştır</Link>
          <Link to="/qr" className={aktif(/^\/qr/)}>QR kodlar</Link>
        </nav>
        {children}
        <p className="note noprint">
          Veriler Kasım 2026 saha gözlemleridir (8 market, 162 etiket); satış hacmi değildir ve güncel ürün partisini göstermez.
          Uzaklıklar il temsil noktasından İstanbul'a kuş uçuşudur.
        </p>
      </div>
    </div>
  );
}

export function Alt() {
  return <div className="foot">İstanbul'u Kim Besliyor? — TÜBİTAK 2204-A Coğrafya Araştırma Projesi</div>;
}

export function Cubuklar({ satirlar, max }) {
  return satirlar.map(([ad, deger, etiket]) => (
    <div className="bar" key={ad}>
      <span>{ad}</span>
      <i style={{ width: `${Math.max(3, (deger / max) * 100)}%` }} />
      <em>{etiket}</em>
    </div>
  ));
}

// Menşe illerinden İstanbul'a temsili bağlantı haritası
export function MenseHaritasi({ noktalar }) {
  const ref = useRef(null);
  const anahtar = JSON.stringify(noktalar);
  const dis = noktalar.filter((p) => !KOORD[p.il]);
  const ist = noktalar.find((p) => p.il === "İSTANBUL");
  const not = [
    dis.map((p) => `${tc(p.il)} (${p.n} kayıt) yurt dışı olduğu için haritada yok.`).join(" "),
    ist ? `İstanbul etiketli ${ist.n} kaydın menşesi yeniden kontrol edilmeli.` : "",
  ].filter(Boolean).join(" ");

  useEffect(() => {
    const noktalar = JSON.parse(anahtar);
    const svg = ref.current;
    if (!svg) return;
    function ciz() {
      const w = svg.clientWidth || 600, h = Math.round(w * 0.5);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.setAttribute("height", h);
      const L0 = 25.6, L1 = 38.2, B0 = 35.9, B1 = 42.3, m = 14, fs = w < 500 ? 11 : 13;
      const P = ([la, lo]) => [m + ((lo - L0) / (L1 - L0)) * (w - 2 * m), m + ((B1 - la) / (B1 - B0)) * (h - 2 * m)];
      const [ix, iy] = P(IST);
      const max = Math.max(...noktalar.map((p) => p.n));
      let a = "", d = "", l = "";
      const kutu = [[ix - 12, iy - 26, ix + 80, iy + 10]];
      const carp = (b) => b[0] < 0 || b[2] > w || b[1] < 0 || b[3] > h || kutu.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
      const pts = noktalar.filter((p) => KOORD[p.il] && p.il !== "İSTANBUL").sort((x, y) => y.n - x.n);
      pts.forEach((p) => { const [x, y] = P(KOORD[p.il]), r = 5 + (5 * p.n) / max; kutu.push([x - r, y - r, x + r, y + r]); });
      pts.forEach((p) => {
        const [x, y] = P(KOORD[p.il]);
        const dx = ix - x, dy = iy - y, len = Math.hypot(dx, dy) || 1, k = 0.18 * len;
        const mx = (x + ix) / 2 - (dy / len) * k, my = (y + iy) / 2 + (dx / len) * k;
        const sw = 1.5 + (3 * p.n) / max, r = 5 + (5 * p.n) / max;
        a += `<path d="M${x},${y} Q${mx},${my} ${ix},${iy}" fill="none" stroke="#5c6f67" stroke-width="${sw}" stroke-dasharray="7 6"/>`;
        d += `<circle cx="${x}" cy="${y}" r="${r}" fill="#4f8a76"/>`;
        const txt = tc(p.il) + (p.n > 1 && pts.length > 1 ? " · " + p.n : ""), tw = txt.length * fs * 0.58;
        for (const [tx, ty, an] of [[x, y + r + fs + 2, "middle"], [x + r + 4, y + fs * 0.35, "start"], [x - r - 4, y + fs * 0.35, "end"], [x, y - r - 5, "middle"]]) {
          const x0 = an === "start" ? tx : an === "end" ? tx - tw : tx - tw / 2;
          const b = [x0, ty - fs, x0 + tw, ty + 3];
          if (!carp(b)) { kutu.push(b); l += `<text x="${tx}" y="${ty}" text-anchor="${an}" font-size="${fs + 1}" fill="currentColor">${esc(txt)}</text>`; break; }
        }
      });
      svg.innerHTML =
        `<text x="${w / 2}" y="${fs + 4}" text-anchor="middle" font-size="${fs + 3}" fill="currentColor">Temsili menşe bağlantısı</text>` +
        a + d +
        `<circle cx="${ix}" cy="${iy}" r="9" fill="#4f8a76"/><text x="${ix + 12}" y="${iy - 8}" font-size="${fs + 2}" fill="currentColor">İstanbul</text>` + l;
    }
    ciz();
    const ro = new ResizeObserver(ciz);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [anahtar]);

  return (
    <div className="arc">
      <svg ref={ref} role="img" aria-label="Menşe illerinden İstanbul'a temsili bağlantılar" />
      {not && <p className="small">{not}</p>}
    </div>
  );
}
