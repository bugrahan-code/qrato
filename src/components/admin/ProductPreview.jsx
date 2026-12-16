// Düzenleme sırasında ürün sayfasının canlı önizlemesi (telefon görünümü)
import TabContent from "../card/TabContent";
import Banner from "../card/Banner";
import { TABS } from "../../utils/tabs";
import { PROSE, tabCizgi } from "../../utils/ui";
import TitleOverlay from "../card/TitleOverlay";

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
        {kapak ? (
          <div className="relative -mx-5 -mt-6 mb-5 aspect-square overflow-hidden">
            <img src={kapak.url} alt="" className="h-full w-full object-cover" />
            <TitleOverlay name={urun.name || "Ürün adı"} as="div" size="text-5xl" pad="px-5 pt-20 pb-5" />
          </div>
        ) : (
          <div className="relative overflow-hidden -mx-5 -mt-6 mb-5">
            <Banner />
            <h1 className="relative px-5 pt-10 pb-4 text-6xl font-normal text-gece leading-[0.95] tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
              {urun.name || "Ürün adı"}
            </h1>
            <div className="relative mx-5 mb-6 h-px bg-koyu/25" />
          </div>
        )}
        <div className="mb-5 flex justify-between gap-4 overflow-x-auto border-b border-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(i)}
              className={tabCizgi(i === activeTab, "text-sm")}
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
