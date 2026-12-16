// Ürün başlığının arkasındaki sade banner: paletin açık tonları, alt kenarda zemine erir.
export default function Banner({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={"absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,black_60%,transparent)] " + className}
    >
      {/* Temel ton: açık nane → çok açık deniz */}
      <div className="absolute inset-0 bg-gradient-to-br from-nane/70 via-nane/35 to-deniz/20" />
      {/* Yumuşak iki leke; derinlik verir, dikkat çekmez */}
      <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-deniz/20 blur-3xl" />
      <div className="absolute -bottom-28 -left-10 h-64 w-64 rounded-full bg-nane/60 blur-3xl" />
    </div>
  );
}
