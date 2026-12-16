// Menşei haritası: ilgili illeri kapsayan Türkiye haritası kesiti,
// her menşe ilinden İstanbul'a kesikli bir yay. Gerçek nakliye güzergâhı değildir.
import { useEffect, useState } from "react";

let veriSozu = null;
const haritaYukle = () => (veriSozu ??= import("../../data/turkiye-harita.json").then((m) => m.default));

const RENK = { gece: "#131b2b", koyu: "#2f4a63", deniz: "#5b91a3", nane: "#cfeae0", zemin: "#eef3f1" };

function kesit(iller, adlar, solBosluk = 0) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const a of adlar) {
    const k = iller[a].k;
    x0 = Math.min(x0, k[0]); y0 = Math.min(y0, k[1]); x1 = Math.max(x1, k[2]); y1 = Math.max(y1, k[3]);
  }
  const pad = 25;
  x0 -= pad + solBosluk; y0 -= pad; x1 += pad; y1 += pad;
  // Çok dar ya da çok yayvan kesitleri dengele
  let w = x1 - x0, h = y1 - y0;
  if (w / h < 1.3) { const e = (1.3 * h - w) / 2; x0 -= e; w = 1.3 * h; }
  if (w / h > 2.2) { const e = (w / 2.2 - h) / 2; y0 -= e; h = w / 2.2; }
  return [x0, y0, w, h];
}

export default function OriginMap({ stats }) {
  const [veri, setVeri] = useState(null);
  useEffect(() => {
    let iptal = false;
    haritaYukle().then((v) => !iptal && setVeri(v));
    return () => { iptal = true; };
  }, []);

  if (!stats) return null;
  const menseler = stats.mense.filter((m) => m.ad !== "İstanbul");
  const disarida = menseler.filter((m) => veri && !veri.iller[m.ad]);
  const istanbulMense = stats.mense.find((m) => m.ad === "İstanbul");

  if (!veri) {
    return <div className="not-prose my-6 aspect-[16/9] rounded-2xl bg-nane/30" aria-hidden="true" />;
  }

  const iller = veri.iller;
  const gorunen = menseler.filter((m) => iller[m.ad]);
  // Yurt dışı menşe varsa solda etiketlere yer aç
  const [vx, vy, vw, vh] = kesit(iller, [...gorunen.map((m) => m.ad), "İstanbul"], disarida.length ? 70 : 0);
  const u = vw / 640; // ekran pikseline yaklaşık birim
  const max = Math.max(...gorunen.map((m) => m.kayit), ...disarida.map((m) => m.kayit), 1);
  const ist = iller["İstanbul"].m;
  const pay = Object.fromEntries(gorunen.map((m) => [m.ad, m.kayit / max]));

  // Yurt dışı menşeler: yay haritanın sol kenarından girer, yanında etiket
  const disYaylar = disarida.map((m, i) => {
    const ey = vy + vh * (0.72 - i * 0.2);
    return { ...m, ex: vx, ey, w: 1.2 + 2.3 * (m.kayit / max) };
  });

  // Etiketler: çakışmayı önlemek için basit yerleşim
  const kutular = [[ist[0] - 4 * u, ist[1] - 26 * u, ist[0] + 80 * u, ist[1] + 6 * u]];
  const fs = 13 * u;
  const carpar = (b) => kutular.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
  const etiketler = [];
  for (const m of [...gorunen].sort((a, b) => b.kayit - a.kayit)) {
    const [x, y] = iller[m.ad].m;
    const yazi = gorunen.length > 1 ? `${m.ad} · ${m.kayit}` : m.ad;
    const tw = yazi.length * fs * 0.55;
    for (const [tx, ty, an] of [[x, y + 18 * u, "middle"], [x + 10 * u, y + 4 * u, "start"], [x - 10 * u, y + 4 * u, "end"], [x, y - 10 * u, "middle"]]) {
      const bx = an === "start" ? tx : an === "end" ? tx - tw : tx - tw / 2;
      const b = [bx, ty - fs, bx + tw, ty + 3 * u];
      if (!carpar(b)) { kutular.push(b); etiketler.push({ ad: m.ad, yazi, tx, ty, an }); break; }
    }
  }

  return (
    <figure className="not-prose mt-2 mb-6">
      <svg
        viewBox={`${vx} ${vy} ${vw} ${vh}`}
        className="w-full h-auto rounded-2xl bg-white border border-slate-200"
        role="img"
        aria-label={`Menşe illerinden İstanbul'a temsili bağlantılar: ${[...gorunen, ...disarida].map((m) => m.ad).join(", ")}`}
      >
        {Object.entries(iller).map(([ad, il]) => (
          <path
            key={ad}
            d={il.d}
            fill={ad === "İstanbul" ? RENK.koyu : pay[ad] != null ? RENK.deniz : RENK.zemin}
            fillOpacity={pay[ad] != null ? 0.35 + 0.65 * pay[ad] : 1}
            stroke="#ffffff"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {gorunen.map((m) => {
          const [x, y] = iller[m.ad].m;
          const dx = ist[0] - x, dy = ist[1] - y, len = Math.hypot(dx, dy) || 1, k = 0.2 * len;
          const cx = (x + ist[0]) / 2 - (dy / len) * k, cy = (y + ist[1]) / 2 + (dx / len) * k;
          return (
            <path
              key={m.ad}
              d={`M${x},${y} Q${cx},${cy} ${ist[0]},${ist[1]}`}
              fill="none"
              stroke={RENK.gece}
              strokeWidth={1.2 + 2.3 * pay[m.ad]}
              strokeDasharray="6 5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity={0.85}
            />
          );
        })}
        {gorunen.map((m) => {
          const [x, y] = iller[m.ad].m;
          return <circle key={m.ad} cx={x} cy={y} r={(3.5 + 3.5 * pay[m.ad]) * u} fill={RENK.gece} stroke="#fff" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />;
        })}
        {disYaylar.map((m) => {
          const dx = ist[0] - m.ex, dy = ist[1] - m.ey, len = Math.hypot(dx, dy) || 1, k = 0.15 * len;
          const cx = (m.ex + ist[0]) / 2 - (dy / len) * k, cy = (m.ey + ist[1]) / 2 + (dx / len) * k;
          return (
            <g key={m.ad}>
              <path
                d={`M${m.ex},${m.ey} Q${cx},${cy} ${ist[0]},${ist[1]}`}
                fill="none"
                stroke={RENK.koyu}
                strokeWidth={m.w}
                strokeDasharray="2 6"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                opacity={0.85}
              />
              <rect x={m.ex + 6 * u} y={m.ey - 30 * u} width={128 * u} height={44 * u} rx={10 * u} fill="#fff" stroke={RENK.deniz} strokeWidth={1} vectorEffect="non-scaling-stroke" />
              <text x={m.ex + 16 * u} y={m.ey - 11 * u} fontSize={14 * u} fill={RENK.gece} fontFamily="'DM Serif Display', Georgia, serif">
                ← {m.ad} · {m.kayit}
              </text>
              <text x={m.ex + 16 * u} y={m.ey + 6 * u} fontSize={11.5 * u} fill="#475569">
                yurt dışı
              </text>
            </g>
          );
        })}
        <circle cx={ist[0]} cy={ist[1]} r={7 * u} fill={RENK.gece} stroke="#fff" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <text x={ist[0] + 10 * u} y={ist[1] - 9 * u} fontSize={15 * u} fill={RENK.gece} fontFamily="'DM Serif Display', Georgia, serif">
          İstanbul
        </text>
        {etiketler.map((e) => (
          <text key={e.ad} x={e.tx} y={e.ty} textAnchor={e.an} fontSize={fs} fill={RENK.gece} paintOrder="stroke" stroke="#ffffff" strokeWidth={3 * u} strokeLinejoin="round">
            {e.yazi}
          </text>
        ))}
      </svg>
      {istanbulMense && (
        <figcaption className="mt-2 text-sm text-slate-500">
          İstanbul etiketli {istanbulMense.kayit} kaydın menşesi ayrıca kontrol edilmeli.
        </figcaption>
      )}
    </figure>
  );
}
