import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Mousewheel } from "swiper/modules";
import { useCard } from "../../hooks/useCard";
import MediaLightbox from "../../components/card/MediaLightbox";

export default function CardPage() {
  const { slug } = useParams();
  const { card, media, loading, error } = useCard(slug);
  const [lightboxData, setLightboxData] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <Link
            to="/"
            className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
          >
            ← Geri
          </Link>
          <p className="mt-8 text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!card) return null;

  const multiple = media.length > 1;

  function openLightbox(index) {
    setLightboxData({ list: media, initialIndex: index });
  }

  function renderMedia(m, index) {
    if (m.type === "image") {
      return (
        <img
          src={m.url}
          alt={m.caption || card.name}
          onClick={() => openLightbox(index)}
          className="max-w-full max-h-[70vh] object-contain cursor-zoom-in"
        />
      );
    }

    if (m.type === "youtube" || m.type === "iframe") {
      return (
        <div className="w-full max-w-3xl aspect-video">
          <iframe
            src={m.url}
            className="w-full h-full rounded-xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={m.caption || "Video"}
          />
        </div>
      );
    }

    return (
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
        className="max-w-full max-h-[70vh] object-contain cursor-zoom-in"
        controls
        playsInline
      />
    );
  }

  return (
    <div className="min-h-screen">
      {/* Üst bar */}
      <div className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto px-6 py-3">
          <Link
            to="/"
            className="text-sm text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1"
          >
            ← Geri
          </Link>
        </div>
      </div>

      <article className="max-w-2xl mx-auto px-6 pt-10 pb-24">
        {/* Başlık */}
        <header className="mb-8">
          <h1
            className="text-5xl sm:text-6xl font-bold tracking-tight text-slate-900 leading-[1.02]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {card.name}
          </h1>
          <div className="mt-4 h-px w-full bg-slate-300/70" />
        </header>

        {/* Medya */}
        {media.length > 0 && (
          <div className="mb-10 -mx-6 sm:mx-0">
            {multiple ? (
              <div className="sm:rounded-2xl overflow-hidden">
                <Swiper
                  modules={[Pagination, Mousewheel]}
                  pagination={{ clickable: true }}
                  mousewheel={{
                    forceToAxis: true,
                    releaseOnEdges: true,
                    sensitivity: 1,
                  }}
                  className="w-full h-[500px] sm:h-[600px]"
                  style={{ paddingBottom: "40px" }}
                >
                  {media.map((m, index) => (
                    <SwiperSlide key={m.id}>
                      <div className="h-full flex flex-col items-center justify-center">
                        <div className="w-full sm:rounded-2xl overflow-hidden bg-slate-900/5 flex items-center justify-center">
                          {renderMedia(m, index)}
                        </div>

                        {m.caption && (
                          <p className="mt-2 mr-2 text-xs text-slate-500 italic self-stretch text-right">
                            {m.caption}
                          </p>
                        )}
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            ) : (
              <div className="flex flex-col h-[500px] sm:h-[600px] items-center justify-center">
                <div className="w-full sm:rounded-2xl overflow-hidden bg-slate-900/5 flex items-center justify-center">
                  {renderMedia(media[0], 0)}
                </div>

                {media[0].caption && (
                  <p className="mt-2 mr-2 text-xs text-slate-500 italic self-stretch text-right">
                    {media[0].caption}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* İçerik */}
        {card.content ? (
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
              className="prose prose-slate prose-lg max-w-none
                         prose-headings:font-serif prose-headings:tracking-tight
                         prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl
                         prose-h1:mt-10 prose-h2:mt-8 prose-h3:mt-6
                         prose-p:leading-relaxed prose-p:text-slate-700
                         prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
                         prose-blockquote:border-l-4 prose-blockquote:border-slate-300
                         prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-slate-600
                         prose-ul:my-4 prose-ol:my-4
                         prose-li:text-slate-700 prose-li:my-1
                         prose-img:rounded-2xl prose-img:my-6 prose-img:cursor-zoom-in
                         prose-strong:text-slate-900"
              dangerouslySetInnerHTML={{ __html: card.content }}
            />
          </div>
        ) : (
          <p className="text-slate-500 italic">
            Bu içerik için henüz bir metin eklenmemiş.
          </p>
        )}

        {/* Alt bilgi */}
        <div className="mt-16 pt-8 border-t border-slate-200 text-center">
          <Link
            to="/"
            className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
          >
            ← Tüm içeriklere dön
          </Link>
        </div>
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