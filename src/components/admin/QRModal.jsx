import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

export default function QRModal({ card, onClose }) {
  const qrRef = useRef(null);

  const url = `${window.location.origin}/kart/${card.slug}`;

  function handleDownload() {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `qr-${card.slug}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center px-6 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-8 max-w-sm w-full text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold text-stone-900 mb-6">
          QR Kod
        </h2>

        <div
          ref={qrRef}
          className="inline-block p-4 bg-white border border-stone-200 rounded"
        >
          <QRCodeCanvas
            value={url}
            size={240}
            level="M"
            includeMargin={false}
          />
        </div>

        <p className="mt-4 text-xs text-stone-400 break-all">{url}</p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-stone-900 text-white rounded text-sm font-medium hover:bg-stone-700 transition-colors"
          >
            PNG İndir
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-stone-600 hover:text-stone-900 transition-colors"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}