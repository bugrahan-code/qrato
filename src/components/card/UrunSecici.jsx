// Ürün adı tıklanınca başka ürüne geçiş. Üç görünüm deneniyor (?secici=a|b|c):
// a: fotoğrafın üstünde buzlu cam koyu panel
// b: başlığın altında yatay kayan ürün adları
// c: tam ekran, küçük fotoğraflı ürün listesi
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import urunler from "../../data/urunler.json";

const kapak = (u) => u.media?.find((m) => m.type === "image")?.url;

export default function UrunSecici({ slug, name }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const tur = ["a", "b", "c"].includes(params.get("secici")) ? params.get("secici") : "a";
  const [acik, setAcik] = useState(false);
  const kutu = useRef(null);

  useEffect(() => {
    if (!acik) return;
    const kapat = (e) => { if (tur !== "c" && !kutu.current?.contains(e.target)) setAcik(false); };
    const tus = (e) => { if (e.key === "Escape") setAcik(false); };
    document.addEventListener("pointerdown", kapat);
    document.addEventListener("keydown", tus);
    return () => { document.removeEventListener("pointerdown", kapat); document.removeEventListener("keydown", tus); };
  }, [acik, tur]);


  const git = (s) => {
    setAcik(false);
    if (s !== slug) {
      const q = params.get("secici") ? `?secici=${params.get("secici")}` : "";
      navigate(`/kart/${s}${q}`);
      window.scrollTo(0, 0);
    }
  };

  return (
    <div ref={kutu} className="relative pointer-events-auto">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={acik}
        onClick={() => setAcik((a) => !a)}
        className="group inline-flex items-baseline gap-[0.18em] text-left cursor-pointer"
      >
        <span>{name}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className={"h-[0.28em] w-[0.28em] opacity-70 group-hover:opacity-100 transition " + (acik ? "rotate-180" : "")}>
          <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="sr-only">Başka bir ürüne geç</span>
      </button>

      {/* a: buzlu cam panel */}
      {acik && tur === "a" && (
        <ul className="absolute left-0 bottom-full mb-4 w-60 rounded-2xl bg-gece/55 backdrop-blur-xl ring-1 ring-white/15 py-2 shadow-2xl text-[17px] leading-normal tracking-normal" style={{ fontFamily: "var(--font-sans)" }}>
          {urunler.map((u) => (
            <li key={u.slug}>
              <button type="button" onClick={() => git(u.slug)}
                className={"flex w-full items-center justify-between px-5 py-[7px] text-left transition " + (u.slug === slug ? "text-white" : "text-white/70 hover:text-white hover:bg-white/10")}>
                {u.name}
                {u.slug === slug && <span className="h-1.5 w-1.5 rounded-full bg-nane" />}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* b: yatay şerit */}
      {acik && tur === "b" && (
        <div className="mt-4 -mx-6 sm:-mx-8 overflow-x-auto [scrollbar-width:none]">
          <div className="flex gap-6 px-6 sm:px-8 pb-1 text-[17px] leading-normal tracking-normal whitespace-nowrap" style={{ fontFamily: "var(--font-sans)" }}>
            {urunler.map((u) => (
              <button key={u.slug} type="button" onClick={() => git(u.slug)}
                className={"pb-1 border-b transition " + (u.slug === slug ? "text-white border-white" : "text-white/65 border-transparent hover:text-white")}>
                {u.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* c: tam ekran liste */}
      {acik && tur === "c" && createPortal(
        <div className="fixed inset-0 z-50 bg-gece/80 backdrop-blur-md overflow-y-auto" onClick={() => setAcik(false)}>
          <div className="max-w-2xl mx-auto px-6 py-10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white/70">
              <span className="text-[13px] tracking-[0.2em] uppercase">Ürünler</span>
              <button type="button" onClick={() => setAcik(false)} className="text-[15px] hover:text-white">Kapat ✕</button>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3">
              {urunler.map((u) => (
                <li key={u.slug}>
                  <button type="button" onClick={() => git(u.slug)}
                    className={"relative block w-full aspect-[4/3] overflow-hidden rounded-xl text-left ring-1 transition " + (u.slug === slug ? "ring-nane ring-2" : "ring-white/10 hover:ring-white/40")}>
                    {kapak(u) && <img src={kapak(u)} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                    <span className="absolute inset-0 bg-gradient-to-t from-gece/80 via-gece/10 to-transparent" />
                    <span className="absolute left-3 bottom-2 text-white text-[1.6rem] leading-none" style={{ fontFamily: "var(--font-display)" }}>{u.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
