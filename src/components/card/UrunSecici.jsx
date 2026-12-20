// Ürün sayfasının üstünde: QR ile gelen kişi geri dönmeden başka ürüne geçebilsin
import { Link, useNavigate } from "react-router-dom";
import urunler from "../../data/urunler.json";

export default function UrunSecici({ slug }) {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-6 pt-5 pb-1 flex items-center justify-between gap-4">
      <Link to="/" className="text-[13px] tracking-[0.2em] uppercase text-koyu/70 hover:text-koyu">
        Soframın Coğrafyası
      </Link>
      <label className="relative">
        <span className="sr-only">Başka bir ürüne geç</span>
        <select
          value={slug}
          onChange={(e) => {
            navigate(`/kart/${e.target.value}`);
            window.scrollTo(0, 0);
          }}
          className="appearance-none cursor-pointer rounded-full border border-slate-300 bg-white/80 py-2 pl-4 pr-9 text-[15px] text-slate-800 hover:border-deniz focus:outline-none focus:ring-2 focus:ring-nane"
        >
          {urunler.map((u) => (
            <option key={u.slug} value={u.slug}>{u.name}</option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs">▼</span>
      </label>
    </div>
  );
}
