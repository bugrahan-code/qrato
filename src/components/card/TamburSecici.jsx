// Tambur (drum roll) ürün seçici: başlığa dokununca ürün adları yukarı-aşağı çevrilir,
// fotoğraf da adla birlikte alttan / üstten kayar. Bırakınca o ürüne geçilir.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import urunler from "../../data/urunler.json";

const kapak = (u) => u.media?.find((m) => m.type === "image")?.url;
// Sonsuz döngü: liste üç kez arka arkaya dizilir, ortadaki kopyada kalınır
const N = urunler.length;
const LISTE = [...urunler, ...urunler, ...urunler];
const BOYUT = "text-[clamp(3.25rem,13vw,7rem)]";

export default function TamburSecici({ slug, name, sorgu = "" }) {
  const navigate = useNavigate();
  const simdiki = Math.max(0, urunler.findIndex((u) => u.slug === slug));
  const [acik, setAcik] = useState(false);
  const [poz, setPoz] = useState(N + simdiki);
  const kat = useRef(null);
  const tambur = useRef(null);
  const satir = useRef(0);
  const zamanlayici = useRef(null);
  const surukle = useRef(null); // { y, top, oynadi }

  // Açılınca: ölç ve şimdiki ürüne kaydır
  useLayoutEffect(() => {
    if (!acik) return;
    const t = tambur.current;
    satir.current = t.firstElementChild?.nextElementSibling?.offsetHeight || 1;
    t.scrollTop = (N + simdiki) * satir.current;
  }, [acik, simdiki]);

  const sec = useCallback((j) => {
    const i = ((Math.round(j) % N) + N) % N;
    if (!urunler[i] || urunler[i].slug === slug) return; // aynı ürün: tambur açık kalsın
    setAcik(false);
    navigate(`/kart/${urunler[i].slug}${sorgu}`);
  }, [navigate, slug, sorgu]);

  const kur = (p) => {
    clearTimeout(zamanlayici.current);
    zamanlayici.current = setTimeout(() => sec(Math.round(p)), 650);
  };

  const kaydirildi = () => {
    const t = tambur.current;
    let p = t.scrollTop / satir.current;
    // Ortadaki kopyadan çıkınca fark ettirmeden bir tur geri/ileri al
    const kay = p < N - 0.5 ? N : p > 2 * N - 0.5 ? -N : 0;
    if (kay) {
      t.scrollTop += kay * satir.current;
      if (surukle.current?.top != null) surukle.current.top += kay * satir.current;
      p += kay;
    }
    setPoz(p);
    if (!surukle.current) kur(p); // basılı tutulurken geçme
  };

  // Basılı tutup sürükleme (fare ve parmak): başlıktan ya da açık tamburdan
  const basla = (e) => {
    surukle.current = { y: e.clientY, top: null, oynadi: false };
    clearTimeout(zamanlayici.current);
    // Tambur açılınca başlık düğmesi kaybolur; hareketi pencereden izle
    const m = (ev) => oynatRef.current(ev);
    const u = () => { window.removeEventListener("pointermove", m); window.removeEventListener("pointerup", u); window.removeEventListener("pointercancel", u); bitirRef.current(); };
    window.addEventListener("pointermove", m);
    window.addEventListener("pointerup", u);
    window.addEventListener("pointercancel", u);
  };
  const oynat = (e) => {
    const d = surukle.current, t = tambur.current;
    if (!d) return;
    if (!acik && Math.abs(e.clientY - d.y) > 6) { setPoz(N + simdiki); setAcik(true); }
    if (!t) return;
    if (d.top == null) { d.top = t.scrollTop; d.y = e.clientY; t.style.scrollSnapType = "none"; }
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 4) d.oynadi = true;
    t.scrollTop = d.top - dy * 1.4; // parmak aşağı: öndeki ürünlere doğru
  };
  const bitir = () => {
    const d = surukle.current, t = tambur.current;
    surukle.current = null;
    if (!t) return;
    if (!d?.oynadi) { t.style.scrollSnapType = ""; return; }
    // Bırakıldığı an: o anki ürün seçilir, kaydırma beklenmez
    clearTimeout(zamanlayici.current);
    const i = Math.round(t.scrollTop / satir.current);
    const j = ((i % N) + N) % N;
    if (urunler[j].slug === slug) { setAcik(false); return; }
    sec(i);
  };

  const oynatRef = useRef(oynat);
  const bitirRef = useRef(bitir);
  useEffect(() => { oynatRef.current = oynat; bitirRef.current = bitir; });
  useEffect(() => () => clearTimeout(zamanlayici.current), []);
  useEffect(() => {
    if (!acik) return;
    const tus = (e) => { if (e.key === "Escape") setAcik(false); };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [acik]);

  const baslik = (
    <h1 className={"text-white font-normal leading-[0.95] tracking-tight " + BOYUT} style={{ fontFamily: "var(--font-display)" }}>
      <button
        type="button"
        onClick={() => { setPoz(N + simdiki); setAcik(true); }}
        onPointerDown={basla}
        className="pointer-events-auto touch-none select-none group inline-flex items-baseline gap-[0.18em] text-left cursor-pointer"
        aria-label={`${name}. Başka bir ürüne geçmek için dokun`}
      >
        <span>{name}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[0.28em] w-[0.28em] opacity-70 group-hover:opacity-100">
          <path d="M8 9l4-4 4 4M8 15l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </h1>
  );

  if (!acik) {
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-gece/85 via-gece/35 to-transparent px-6 sm:px-8 pt-28 pb-6 sm:pb-8">
        {baslik}
      </div>
    );
  }

  return (
    <div ref={kat} className="absolute inset-0 z-20 overflow-hidden bg-gece" onClick={(e) => { if (e.target === e.currentTarget) setAcik(false); }}>
      {/* Fotoğraflar: adla birlikte bulanıklaşarak birbirine geçer, keskin çizgi yok */}
      <div className="absolute inset-0" aria-hidden="true">
        {urunler.map((u, i) => {
          // döngüde en yakın uzaklık
          const fark = Math.abs(((((poz - i) % N) + N + N / 2) % N) - N / 2);
          if (fark >= 1) return null;
          return (
            <img
              key={u.slug}
              src={kapak(u)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              style={{ opacity: 1 - fark, filter: `blur(${fark * 14}px)`, transform: `scale(${1 + fark * 0.06})` }}
            />
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gece/90 via-gece/30 to-transparent" />

      {/* Tambur */}
      <div className={"absolute inset-x-0 bottom-0 px-6 sm:px-8 pb-6 sm:pb-8 " + BOYUT} style={{ fontFamily: "var(--font-display)" }}>
        <div
          ref={tambur}
          onScroll={kaydirildi}
          onPointerDown={(e) => { if (e.pointerType === "mouse") basla(e); }}
          role="listbox"
          aria-label="Ürünler"
          className="relative select-none cursor-grab active:cursor-grabbing overflow-y-scroll snap-y snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            height: "3.3em",
            maskImage: "linear-gradient(to bottom, transparent, #000 35%, #000 65%, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 35%, #000 65%, transparent)",
          }}
        >
          <div style={{ height: "1.1em" }} />
          {LISTE.map((u, i) => {
            const uzak = Math.min(1, Math.abs(i - poz));
            return (
              <button
                key={i}
                type="button"
                role="option"
                aria-selected={i === N + simdiki}
                onClick={() => tambur.current.scrollTo({ top: i * satir.current, behavior: "smooth" })}
                className="block w-full snap-center text-left text-white leading-[1.1] tracking-tight origin-left"
                style={{ height: "1.1em", opacity: 1 - 0.65 * uzak, transform: `scale(${1 - 0.25 * uzak})` }}
              >
                {u.name}
              </button>
            );
          })}
          <div style={{ height: "1.1em" }} />
        </div>
      </div>
    </div>
  );
}
