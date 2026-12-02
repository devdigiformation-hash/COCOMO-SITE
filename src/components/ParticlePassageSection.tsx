import type { CocomoVariant } from '../data/cocomoCatalog';

export interface ParticlePassageSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  activeVariant: CocomoVariant;
  passageProgress: number;
  webglFailed: boolean;
}

const VERIFIED_CORE_ELEMENTS = [
  'Wheat Flour Shell',
  'Cocoa Powder',
  'Whey & Skimmed Milk',
  'Smooth Cream Center',
  'Bite-Sized Crunch',
];

export function ParticlePassageSection({
  sectionRef,
  activeVariant,
  passageProgress,
  webglFailed,
}: ParticlePassageSectionProps) {
  const headlineOpacity =
    passageProgress < 0.08
      ? Math.max(0.45, passageProgress / 0.08)
      : passageProgress > 0.9
        ? Math.max(0.25, 1 - (passageProgress - 0.9) / 0.1)
        : 1;

  return (
    <section
      id="passage"
      ref={sectionRef}
      aria-label="Cocomo biscuit and chocolate burst transition"
      className="relative z-10 h-[145vh] w-full bg-gradient-to-b from-[#FAF1E4] via-[#F2DFC6] to-[#FFF8EE] text-center text-[#24120B]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-between overflow-hidden px-4 pt-20 pb-8 sm:pt-24 sm:pb-12">
        {/* Subtle radial glow framing the 3D packet burst */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 52%, ${activeVariant.glowColor}2E 0%, transparent 56%)`,
          }}
          aria-hidden="true"
        />

        {/* Top Title Block — cleanly locked below sticky navbar */}
        <div
          className="relative z-30 mx-auto flex max-w-3xl flex-col items-center transition-opacity duration-200"
          style={{ opacity: headlineOpacity }}
        >
          <span className="rounded-full border border-[#24120B]/15 bg-white/85 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#5B392A] shadow-xs backdrop-blur-sm">
            The Burst Inside
          </span>

          <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            CRUNCH. CREAM. COCOMO.
          </h2>

          <p className="mt-2 max-w-xl text-xs font-medium text-[#5B392A] sm:text-base">
            Stamped Bisconni biscuit medallions and glossy chocolate droplets fan outward as the{' '}
            <strong className="text-[#24120B]">{activeVariant.name}</strong> packet descends to the
            showcase shelf.
          </p>
        </div>

        {/* Central Open Cinema Stage for WebGL 3D Packet + Particle Burst */}
        {webglFailed ? (
          <div className="relative z-20 my-4 flex items-center justify-center gap-4">
            <img src="/assets/particles/biscuit-1.webp" alt="" className="h-14 w-14 object-contain" />
            <img
              src={activeVariant.frontImage}
              alt={activeVariant.fullName}
              className="h-44 w-auto object-contain drop-shadow-xl"
            />
            <img src="/assets/particles/choc-drop-1.webp" alt="" className="h-12 w-12 object-contain" />
          </div>
        ) : (
          <div className="pointer-events-none flex-1" aria-hidden="true" />
        )}

        {/* Bottom Verified Elements */}
        <div
          className="relative z-30 mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-1.5 transition-opacity duration-200 sm:gap-2"
          style={{ opacity: headlineOpacity }}
        >
          {VERIFIED_CORE_ELEMENTS.map((item) => (
            <span
              key={item}
              className="rounded-full border border-[#24120B]/10 bg-white/85 px-3 py-1 text-[11px] font-bold text-[#24120B] shadow-sm backdrop-blur-sm sm:px-3.5 sm:py-1.5 sm:text-xs"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
