// Ürün adı tıklanınca açılan ürün listesi: QR ile gelen kişi geri dönmeden başka ürüne geçebilsin
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import urunler from "../../data/urunler.json";

export default function UrunSecici({ slug, name, className = "" }) {
  const navigate = useNavigate();
  const [acik, setAcik] = useState(false);
  const kutu = useRef(null);

  useEffect(() => {
    if (!acik) return;
    const kapat = (e) => { if (!kutu.current?.contains(e.target)) setAcik(false); };
    const tus = (e) => { if (e.key === "Escape") setAcik(false); };
    document.addEventListener("pointerdown", kapat);
    document.addEventListener("keydown", tus);
    return () => { document.removeEventListener("pointerdown", kapat); document.removeEventListener("keydown", tus); };
  }, [acik]);

  return (
    <div ref={kutu} className="relative pointer-events-auto inline-block">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={acik}
        onClick={() => setAcik((a) => !a)}
        className={"inline-flex items-baseline gap-3 text-left cursor-pointer " + className}
      >
        <span>{name}</span>
        <span aria-hidden="true" className={"text-[0.3em] opacity-80 transition-transform " + (acik ? "rotate-180" : "")}>▼</span>
        <span className="sr-only">Başka bir ürüne geç</span>
      </button>
      {acik && (
        <ul
          role="listbox"
          aria-label="Ürünler"
          className="absolute left-0 bottom-full mb-3 w-56 max-h-[min(26rem,55vh)] overflow-auto rounded-2xl bg-white py-2 shadow-xl ring-1 ring-black/5 tracking-normal leading-normal"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {urunler.map((u) => (
            <li key={u.slug} role="option" aria-selected={u.slug === slug}>
              <button
                type="button"
                onClick={() => {
                  setAcik(false);
                  if (u.slug !== slug) { navigate(`/kart/${u.slug}`); window.scrollTo(0, 0); }
                }}
                className={"block w-full px-5 py-2 text-left text-[17px] hover:bg-nane/40 " + (u.slug === slug ? "text-koyu font-semibold" : "text-slate-800")}
              >
                {u.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
