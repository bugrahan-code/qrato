// Ürün adı, fotoğrafın alt kısmında koyu geçiş üzerinde beyaz yazılır.
// slug verilirse ad tıklanabilir olur ve ürün listesini açar.
import UrunSecici from "./UrunSecici";

export default function TitleOverlay({ name, slug, as: Tag = "h1", size = "text-[clamp(3.25rem,13vw,7rem)]", pad = "px-6 sm:px-8 pt-28 pb-6 sm:pb-8" }) {
  const sinif = "text-white font-normal leading-[0.95] tracking-tight " + size;
  return (
    <div className={"pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-gece/85 via-gece/35 to-transparent " + pad}>
      <Tag className={sinif} style={{ fontFamily: "var(--font-display)" }}>
        {slug ? <UrunSecici slug={slug} name={name} /> : name}
      </Tag>
    </div>
  );
}
