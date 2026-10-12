import { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Keyboard } from "swiper/modules";

export default function MediaLightbox({ mediaList, initialIndex = 0, onClose }) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const dragStartRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const swiperRef = useRef(null);
  const pinchStartRef = useRef({ distance: 0, scale: 1 });
  const touchStartRef = useRef({ x: 0, y: 0 });

  const MIN_SCALE = 1;
  const MAX_SCALE = 4;
  const ZOOM_STEP = 0.3;

  function resetTransform() {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }

  function handleSlideChange(swiper) {
    resetTransform();
    setActiveIndex(swiper.activeIndex);
  }
  
  // Geri tuşu → lightbox kapat (sayfa değişmesin)
  useEffect(() => {
    // Açılırken history'e state ekle
    window.history.pushState({ lightboxOpen: true }, "");

    const handlePopState = () => {
      onClose();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [onClose]);

  // Zoom > 1 ise swipe'ı kapat (pan çalışsın)
  useEffect(() => {
    if (!swiperRef.current) return;
    swiperRef.current.allowTouchMove = scale <= 1;
  }, [scale]);

  // ESC + body scroll + arka plan video durdurma
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "0") resetTransform();
    }
    document.addEventListener("keydown", handleKey);

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.setProperty("--scrollbar-width", `${scrollbarWidth}px`);
    document.body.classList.add("modal-open");

    function pauseOutsideVideos() {
      const modalRoot = containerRef.current;
      document.querySelectorAll("video").forEach((v) => {
        if (modalRoot && modalRoot.contains(v)) return;
        v.pause();
      });
    }

    pauseOutsideVideos();
    const t = setTimeout(pauseOutsideVideos, 150);

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.classList.remove("modal-open");
      document.body.style.removeProperty("--scrollbar-width");
      clearTimeout(t);
    };
  }, [onClose]);

  function handleWheel(e) {
    e.preventDefault();
    const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
    setScale((prev) => {
      const next = Math.min(Math.max(prev + delta, MIN_SCALE), MAX_SCALE);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  }

  function handleDoubleClick() {
    if (scale > 1) resetTransform();
    else setScale(2);
  }

  function handleMouseDown(e) {
    if (scale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  }

  function handleMouseMove(e) {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  }

  function handleMouseUp() {
    setIsDragging(false);
  }

  function getDistance(t1, t2) {
    return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
  }

  function handleTouchStart(e) {
    if (e.touches.length === 2) {
      pinchStartRef.current = {
        distance: getDistance(e.touches[0], e.touches[1]),
        scale: scale,
      };
    } else if (e.touches.length === 1 && scale > 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      };
    }
  }

  function handleTouchMove(e) {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = getDistance(e.touches[0], e.touches[1]);
      const ratio = dist / pinchStartRef.current.distance;
      const next = Math.min(
        Math.max(pinchStartRef.current.scale * ratio, MIN_SCALE),
        MAX_SCALE
      );
      setScale(next);
      if (next === 1) setPosition({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && scale > 1) {
      e.preventDefault();
      setPosition({
        x: e.touches[0].clientX - touchStartRef.current.x,
        y: e.touches[0].clientY - touchStartRef.current.y,
      });
    }
  }

  if (!mediaList || mediaList.length === 0) return null;

  const multiple = mediaList.length > 1;

  function renderSlide(m, isActive) {
    if (m.type === "image") {
      const transform = isActive
        ? `translate(${position.x}px, ${position.y}px) scale(${scale})`
        : "translate(0, 0) scale(1)";

      return (
        <img
          src={m.url}
          alt={m.caption || ""}
          draggable={false}
          onWheel={isActive ? handleWheel : undefined}
          onDoubleClick={isActive ? handleDoubleClick : undefined}
          onMouseDown={isActive ? handleMouseDown : undefined}
          onTouchStart={isActive ? handleTouchStart : undefined}
          onTouchMove={isActive ? handleTouchMove : undefined}
          style={{
            transform,
            transition: isDragging ? "none" : "transform 0.15s ease-out",
            cursor: !isActive
              ? "default"
              : scale > 1
              ? isDragging
                ? "grabbing"
                : "grab"
              : "zoom-in",
          }}
          className="max-w-full max-h-[85vh] object-contain select-none"
        />
      );
    }

    if (m.type === "youtube" || m.type === "iframe") {
      return (
        <div className="w-[90vw] max-w-5xl aspect-video">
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
        className="max-w-full max-h-[85vh] object-contain select-none"
        controls
        playsInline
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-black/95"
      onClick={(e) => {
        if (e.target === containerRef.current) onClose();
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Kapat */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-30"
        title="Kapat (ESC)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Zoom göstergesi */}
      {scale > 1 && (
        <div className="absolute top-4 left-4 z-30">
          <button
            onClick={resetTransform}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs transition-colors"
            title="Sıfırla (0)"
          >
            {Math.round(scale * 100)}% · Sıfırla
          </button>
        </div>
      )}

      {/* Hint */}
      {scale === 1 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-white/10 text-white/70 text-xs backdrop-blur-sm z-30 whitespace-nowrap hidden sm:block">
          ← → Geçiş · Tekerlek: Zoom · Çift tık: 2x · ESC: Kapat
        </div>
      )}

      {/* Swiper */}
      {multiple ? (
        <Swiper
          modules={[Pagination, Keyboard]}
          pagination={{ clickable: true, dynamicBullets: true }}
          keyboard={{ enabled: true }}
          initialSlide={initialIndex}
          resistance={true}
          resistanceRatio={0.85}
          followFinger={true}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          onSlideChange={handleSlideChange}
          className="w-full h-full lightbox-swiper"
          style={{ paddingBottom: "50px", paddingTop: "20px" }}
        >
          {mediaList.map((m, i) => (
            <SwiperSlide key={m.id || i}>
              <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                <div className="flex-1 flex items-center justify-center w-full min-h-0">
                  {renderSlide(m, i === activeIndex)}
                </div>
                {m.caption && (
                  <p className="shrink-0 max-w-[90vw] text-white text-sm italic text-center px-3">
                    {m.caption}
                  </p>
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3">
          <div className="flex-1 flex items-center justify-center w-full min-h-0">
            {renderSlide(mediaList[0], true)}
          </div>
          {mediaList[0].caption && (
            <p className="shrink-0 max-w-[90vw] text-white text-sm italic text-center px-3">
              {mediaList[0].caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}