import { useState } from "react";
import { useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Mousewheel } from "swiper/modules";
import urunler from "../../data/urunler.json";
import kayitlar from "../../data/kayitlar.json";
import { urunIstatistik } from "../../utils/stats";
import { TABS } from "../../utils/tabs";
import TabContent from "../../components/card/TabContent";
import Banner from "../../components/card/Banner";
import { PROSE, tabClass } from "../../utils/ui";
import MediaLightbox from "../../components/card/MediaLightbox";

export default function CardPage() {
  const { slug } = useParams();
  const card = urunler.find((u) => u.slug === slug);
  const [lightboxData, setLightboxData] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);

  if (!card) {
    return (
      <div className="min-h-screen">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <p className="text-slate-500">İçerik bulunamadı.</p>
        </div>
      </div>
    );
  }

  const media = card.media ?? [];
  const tabs = TABS;
  const tab = tabs[activeTab] ?? tabs[0];
  const stats = urunIstatistik(kayitlar, card.slug);

  const multiple = media.length > 1;

  function openLightbox(index) {
    setLightboxData({ list: media, initialIndex: index });
  }

  function renderSlideContent(m, index) {
    // YouTube / iframe — kendi oranında, sarıcı 16:9
    if (m.type === "youtube" || m.type === "iframe") {
      return (
        <div className="relative w-full max-w-3xl aspect-video">
          <iframe
            src={m.url}
            className="w-full h-full rounded-xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={m.caption || "Video"}
          />
          {m.caption && (
            <div className="absolute bottom-0 right-0 px-2 py-1 bg-black/30 backdrop-blur-md rounded-tl-md z-10">
              <p className="text-[11px] text-white/90 italic leading-tight max-w-[200px] truncate">
                {m.caption}
              </p>
            </div>
          )}
        </div>
      );
    }

    // Video — sarmalayıcı görsele göre
    if (m.type === "video") {
      return (
        <div className="relative inline-block max-h-full max-w-full">
          <video
            src={m.url}
            onClick={(e) => {
              e.preventDefault();
              document.querySelectorAll("video").forEach((v) => {
                v.pause();
                v.currentTime = 0;
              });
              openLightbox(index);
            }}
            className="block max-h-full max-w-full object-contain cursor-zoom-in"
            controls
            playsInline
          />
          {m.caption && (
            <div className="absolute bottom-0 right-0 px-2 py-1 bg-black/30 backdrop-blur-md rounded-tl-md z-10">
              <p className="text-[11px] text-white/90 italic leading-tight max-w-[200px] truncate">
                {m.caption}
              </p>
            </div>
          )}
        </div>
      );
    }

    // Görsel — kare kutuyu doldurur, ortadan kırpılır
    return (
      <div className="relative h-full w-full">
        <img
          src={m.url}
          alt={m.caption || card.name}
          onClick={() => openLightbox(index)}
          className="block h-full w-full object-cover cursor-zoom-in"
        />
        {m.caption && (
          <div className="absolute bottom-0 right-0 px-2 py-1 bg-black/30 backdrop-blur-md rounded-tl-md z-10">
            <p className="text-[11px] text-white/90 italic leading-tight max-w-[200px] truncate">
              {m.caption}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Sayfanın sol ve sağ kenarında, o anki görselin bulanık rengi (geniş ekranlarda) */}
      {media[activeSlide]?.type === "image" &&
        ["left-0 [mask-image:linear-gradient(to_right,black,transparent)]", "right-0 [mask-image:linear-gradient(to_left,black,transparent)]"].map((yan) => (
          <div
            key={yan}
            aria-hidden="true"
            className={"hidden lg:block fixed inset-y-0 w-[11vw] max-w-48 overflow-hidden pointer-events-none " + yan}
          >
            <img
              src={media[activeSlide].url}
              alt=""
              className="h-full w-full object-cover scale-125 blur-3xl opacity-60 transition-opacity duration-500"
            />
          </div>
        ))}

      {/* Başlık: ekran boyunca, paletin açık tonlarından banner üzerinde */}
      <header className="relative overflow-hidden">
        <Banner />
        <div className="relative max-w-2xl mx-auto px-6 pt-16 pb-12 sm:pt-20 sm:pb-14">
          <h1
            className="text-[clamp(3.75rem,14vw,8rem)] font-normal text-gece leading-[0.95] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {card.name}
          </h1>
          <div className="mt-6 h-px w-full bg-koyu/25" />
        </div>
      </header>

      <article className="max-w-2xl mx-auto px-6 pb-24">

        {/* Medya */}
        {media.length > 0 && (
          <div className="mb-10 -mx-6 sm:mx-0">
            {multiple ? (
              <div className="relative sm:rounded-2xl overflow-hidden">
                <Swiper
                  modules={[Pagination, Mousewheel]}
                  pagination={{ clickable: true }}
                  onSlideChange={(sw) => setActiveSlide(sw.activeIndex)}
                  mousewheel={{
                    forceToAxis: true,
                    releaseOnEdges: true,
                    sensitivity: 1,
                  }}
                  className="card-detail-swiper w-full sm:max-w-3xl sm:mx-auto aspect-square bg-slate-900/10 backdrop-blur-md sm:rounded-2xl overflow-hidden"
                >
                  {media.map((m, index) => (
                    <SwiperSlide key={m.id}>
                      <div className="h-full w-full flex items-center justify-center">
                        {renderSlideContent(m, index)}
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            ) : (
              <div className="relative w-full sm:max-w-3xl sm:mx-auto aspect-square bg-slate-900/10 backdrop-blur-md sm:rounded-2xl overflow-hidden flex items-center justify-center">
                {renderSlideContent(media[0], 0)}
              </div>
            )}
          </div>
        )}

        {/* Sekmeler */}
        {tabs.length > 0 && (
          <div role="tablist" className="mb-8 flex gap-2 overflow-x-auto pb-1">
            {tabs.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={i === activeTab}
                onClick={() => setActiveTab(i)}
                className={tabClass(i === activeTab)}
              >
                {t.title}
              </button>
            ))}
          </div>
        )}

        {/* İçerik */}
        {tab ? (
          <div
            onClick={(e) => {
              const target = e.target;
              if (target.tagName === "IMG") {
                const idx = media.findIndex((m) => m.url === target.src);
                if (idx >= 0) {
                  openLightbox(idx);
                } else {
                  setLightboxData({
                    list: [{ type: "image", url: target.src }],
                    initialIndex: 0,
                  });
                }
              }
            }}
          >
            <div
              className={PROSE}
            >
              <TabContent tabId={tab.id} urun={card} stats={stats} />
            </div>
          </div>
        ) : (
          <p className="text-slate-500 italic">
            Bu içerik için henüz bir metin eklenmemiş.
          </p>
        )}

      </article>

      {/* Lightbox */}
      {lightboxData && (
        <MediaLightbox
          mediaList={lightboxData.list}
          initialIndex={lightboxData.initialIndex}
          onClose={() => setLightboxData(null)}
        />
      )}
    </div>
  );
}
