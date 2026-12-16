// Ürün sayfası ile düzenleme önizlemesinin ortak görünüm sınıfları

export const PROSE = `prose prose-slate prose-lg max-w-none
  prose-headings:font-serif prose-headings:font-normal
  prose-h1:text-5xl prose-h2:text-4xl prose-h3:text-[2rem] prose-headings:leading-tight prose-headings:text-gece
  prose-h1:mt-12 prose-h2:mt-12 prose-h3:mt-10 prose-h3:mb-4
  prose-headings:border-b prose-headings:border-koyu/15 prose-headings:pb-2
  prose-p:leading-relaxed prose-p:text-slate-700
  prose-a:text-koyu prose-a:no-underline hover:prose-a:underline
  prose-blockquote:border-l-4 prose-blockquote:border-slate-300
  prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-slate-600
  prose-ul:my-4 prose-ol:my-4
  prose-li:text-slate-700 prose-li:my-1
  prose-img:rounded-2xl prose-img:my-6 prose-img:cursor-zoom-in
  prose-strong:text-slate-900`;

export function tabClass(active, size = "text-[17px]") {
  return (
    `flex-1 min-w-max px-5 py-2.5 rounded-full ${size} font-serif transition-colors ` +
    (active
      ? "bg-koyu text-white"
      : "bg-white/70 text-slate-700 border border-slate-200 hover:text-koyu hover:border-deniz")
  );
}

// Ürün sayfası sekmeleri: alt çizgili
export const TAB_SATIR = "mb-8 flex overflow-x-auto border-b border-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
// Her sekme eşit pay alır; alt çizgi sekmenin tamamı boyunca
export function tabCizgi(active, size = "text-[19px]") {
  return (
    `flex-1 min-w-max px-3 -mb-px pb-3 pt-1 text-center ${size} font-serif border-b-2 transition-colors ` +
    (active ? "border-gece text-gece" : "border-transparent text-slate-500 hover:text-slate-800")
  );
}
