// Ana sayfanın üst bandı: proje adı ve slogan
export default function SiteHeader() {
  return (
    <header className="max-w-3xl mx-auto px-6 sm:px-16 pt-14 pb-4 sm:pt-16 text-center">
      <p className="text-xs sm:text-sm tracking-[0.25em] uppercase text-koyu/80">İstanbul'u Kim Besliyor?</p>
      <h1
        className="mt-3 text-[clamp(2.75rem,9vw,4.5rem)] leading-[1] text-gece"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Soframın Coğrafyası
      </h1>
      <p className="mt-4 text-lg text-slate-600 italic">
        Sofrandaki her ürünün bir coğrafyası, bir yolculuğu ve bir hikâyesi var.
      </p>
      <div className="mt-8 h-px w-full bg-koyu/15" />
    </header>
  );
}
