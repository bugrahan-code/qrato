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
            to="/yonetim"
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

    // Görsel — sarmalayıcı görsele göre, max sınırlı
    return (
      <div className="relative inline-block max-h-full max-w-full">
        <img
          src={m.url}
          alt={m.caption || card.name}
          onClick={() => openLightbox(index)}
          className="block max-h-full max-w-full object-contain cursor-zoom-in"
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
      {/* Üst bar */}
      <div className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto px-6 py-3">
          <Link
            to="/yonetim"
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
                  className="card-detail-swiper w-full sm:max-w-3xl sm:mx-auto h-[500px] sm:h-[600px] bg-slate-900/10 backdrop-blur-md sm:rounded-2xl overflow-hidden"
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
              <div className="w-full sm:max-w-3xl sm:mx-auto h-[500px] sm:h-[600px] bg-slate-900/10 backdrop-blur-md sm:rounded-2xl overflow-hidden flex items-center justify-center">
                {renderSlideContent(media[0], 0)}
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
            to="/yonetim"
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
