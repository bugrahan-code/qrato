import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Mousewheel } from "swiper/modules";

function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<\/(p|div|h[1-6]|li)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

export default function CardItem({ card, onDelete, onShowQR }) {
  const cleanText = stripHtml(card.content);
  const preview = cleanText.slice(0, 200);
  const media = card.card_media ?? [];
  const hasMedia = media.length > 0;
  const multiple = media.length > 1;
  const hasActions = onShowQR || onDelete;

  return (
    <div className="group relative max-w-3xl mx-auto">
      <div
        className="
          absolute z-10
          top-0 left-1/2 -translate-x-1/2 -translate-y-6
          w-[85%] max-w-[320px]
          sm:top-1/2 sm:left-0 sm:translate-x-0 sm:-translate-y-1/2
          sm:w-70 sm:h-60 sm:max-w-none sm:-ml-8
        "
      >
        <div className="aspect-[4/3] sm:aspect-auto sm:h-full rounded-2xl overflow-hidden shadow-2xl shadow-blue-500/40 bg-gradient-to-br from-blue-200 via-slate-300 to-blue-300 relative">
          {hasMedia ? (
            <>
              <Swiper
                modules={[Pagination, Mousewheel]}
                pagination={multiple ? { clickable: true } : false}
                mousewheel={{
                  forceToAxis: false,
                  releaseOnEdges: true,
                  sensitivity: 1,
                  thresholdDelta: 10,
                }}
                className="w-full h-full"
              >
                {media.map((m) => (
                  <SwiperSlide key={m.id}>
                    {m.type === "image" ? (
                      <img
                        src={m.url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : m.type === "youtube" || m.type === "iframe" ? (
                      <div className="w-full h-full relative">
                        {/* YouTube iframe — tam aktif */}
                        <iframe
                          src={m.url}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title="Video"
                        />

                        {/* Sol kenar: swipe alanı (şeffaf) */}
                        <div className="absolute top-0 bottom-0 left-0 w-4 z-10" />

                        {/* Sağ kenar: swipe alanı (şeffaf) */}
                        <div className="absolute top-0 bottom-0 right-0 w-4 z-10" />
                      </div>
                    ) : (
                      <video
                        src={m.url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                      />
                    )}
                  </SwiperSlide>
                ))}
              </Swiper>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 via-transparent to-blue-300/10 pointer-events-none" />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-white/90 text-6xl font-semibold drop-shadow-lg">
                {card.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {hasActions && (
          <div className="sm:hidden mt-2 flex items-center justify-center gap-2 text-xs">
            {onShowQR && (
              <>
                <button
                  onClick={() => onShowQR(card)}
                  className="font-medium text-slate-500 hover:text-slate-900 transition-colors"
                >
                  QR
                </button>
                <span className="text-slate-300">·</span>
              </>
            )}
            <Link
              to={`/duzenle/${card.slug}`}
              className="font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              Düzenle
            </Link>
            {onDelete && (
              <>
                <span className="text-slate-300">·</span>
                <button
                  onClick={() => onDelete(card)}
                  className="font-medium text-slate-500 hover:text-red-600 transition-colors"
                >
                  Sil
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <Link
        to={`/kart/${card.slug}`}
        className="
          block bg-white rounded-3xl
          shadow-xl shadow-slate-300/40
          hover:shadow-2xl hover:shadow-slate-400/50
          transition-all duration-300 hover:-translate-y-1
          pt-[clamp(240px,45%,320px)] pb-8 px-6
          sm:pt-12 sm:pb-10 sm:pl-72 sm:pr-10 sm:min-h-[200px]
        "
      >
        <div className="text-center sm:text-left">
          <h3
            className="text-4xl font-bold tracking-tight text-slate-900 leading-[1.05]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {card.name}
          </h3>
          <div className="mt-3 h-px w-full bg-slate-300/70" />

          {preview && (
            <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line line-clamp-4">
              {preview}
              {cleanText.length > 200 ? "..." : ""}
            </p>
          )}
        </div>
      </Link>

      {hasActions && (
        <div className="hidden sm:flex absolute top-4 right-4 z-20 items-center gap-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
          {onShowQR && (
            <>
              <button
                onClick={() => onShowQR(card)}
                className="font-medium text-slate-500 hover:text-slate-900 transition-colors"
              >
                QR
              </button>
              <span className="text-slate-300">·</span>
            </>
          )}
          <Link
            to={`/duzenle/${card.slug}`}
            className="font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            Düzenle
          </Link>
          {onDelete && (
            <>
              <span className="text-slate-300">·</span>
              <button
                onClick={() => onDelete(card)}
                className="font-medium text-slate-500 hover:text-red-600 transition-colors"
              >
                Sil
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}