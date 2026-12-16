// Düzenleme sırasında ürün sayfasının canlı önizlemesi (telefon görünümü)
import TabContent from "../card/TabContent";
import { TABS } from "../../utils/tabs";
import { PROSE, tabClass } from "../../utils/ui";

export default function ProductPreview({ urun, stats, activeTab, onTabChange }) {
  const kapak = (urun.media ?? []).find((m) => m.type === "image");
  const tab = TABS[activeTab] ?? TABS[0];

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/60 overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-100 text-xs text-slate-400">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        Canlı önizleme · kaydetmeden önceki hâli
      </div>
      <div className="px-5 pt-6 pb-8 max-h-[calc(100vh-8rem)] overflow-y-auto">
        <div className="relative overflow-hidden -mx-5 -mt-6 mb-5">
          <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" aria-hidden="true">
            {kapak && <img src={kapak.url} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover scale-125 blur-2xl opacity-90" />}
          <div className="absolute inset-0 bg-white/35" />
          </div>
          <h1 className="relative px-5 pt-10 pb-8 text-6xl font-normal text-gece leading-[0.95] tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            {urun.name || "Ürün adı"}
          </h1>
        </div>
        {kapak && (
          <img src={kapak.url} alt="" className="mb-5 w-full h-48 object-cover rounded-2xl bg-slate-100" />
        )}
        <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(i)}
              className={tabClass(i === activeTab, "text-sm") + " !px-3 !py-1.5"}
            >
              {t.title}
            </button>
          ))}
        </div>
        <div className={PROSE + " prose-base"}>
          <TabContent tabId={tab.id} urun={urun} stats={stats} />
        </div>
      </div>
    </div>
  );
}
