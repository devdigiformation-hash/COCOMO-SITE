import { useState } from 'react';
import { Eye, Plus, Sparkles } from 'lucide-react';
import { COCOMO_VARIANTS, type CocomoVariant } from '../data/cocomoCatalog';

export interface ShopSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  activeIndex: number;
  webglFailed: boolean;
  isDocked: boolean;
  selectedCardSlotRef: React.MutableRefObject<HTMLElement | null>;
  cardHoverTiltRef: React.MutableRefObject<{ x: number; y: number }>;
  onSelectVariant: (index: number) => void;
  onAddToCart: (variant: CocomoVariant, sourceEl: HTMLElement | null) => void;
  onInspectVariant: (variant: CocomoVariant) => void;
}

export function ShopSection({
  sectionRef,
  activeIndex,
  webglFailed,
  isDocked,
  selectedCardSlotRef,
  cardHoverTiltRef,
  onSelectVariant,
  onAddToCart,
  onInspectVariant,
}: ShopSectionProps) {
  const [hoveredTilt, setHoveredTilt] = useState<{ id: string; rx: number; ry: number } | null>(
    null
  );

  return (
    <section
      id="products"
      ref={sectionRef}
      className="relative z-10 w-full bg-[#FFF8EE] py-14 text-[#24120B] sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#24120B]/8 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#5B392A]">
              Verified Bisconni Cocomo Showcase
            </span>
            <h2 className="font-display mt-2.5 text-4xl font-bold tracking-tight sm:text-5xl">
              PICK YOUR PACK
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#5B392A] sm:text-base">
              Six genuine Bisconni Cocomo packs verified from official brand listings and Pakistani
              retailers. Select any pack to bring the live 3D traveller onto its pedestal.
            </p>
          </div>
          <div className="rounded-2xl border border-[#24120B]/10 bg-white/80 px-4 py-2 text-xs font-semibold text-[#5B392A]">
            Demo showcase only · Verified PKR prices shown where sourced; archival classics marked Demo
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COCOMO_VARIANTS.map((variant, idx) => {
            const isSelected = idx === activeIndex;
            const tilt = hoveredTilt?.id === variant.id ? hoveredTilt : null;

            return (
              <article
                key={variant.id}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                  const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                  if (isSelected) {
                    cardHoverTiltRef.current = { x: -ny, y: nx };
                  } else {
                    setHoveredTilt({ id: variant.id, rx: -ny * 5, ry: nx * 6 });
                  }
                }}
                onMouseLeave={() => {
                  if (isSelected) {
                    cardHoverTiltRef.current = { x: 0, y: 0 };
                  }
                  setHoveredTilt(null);
                }}
                style={{
                  transform:
                    !isSelected && tilt
                      ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                      : undefined,
                }}
                className={`group relative flex flex-col justify-between rounded-3xl border p-5 transition-all duration-300 ${
                  isSelected
                    ? 'border-[#24120B]/30 bg-white shadow-[0_24px_60px_rgba(36,18,11,0.12)] ring-2 ring-[#D41418]/25'
                    : 'border-[#24120B]/10 bg-white/85 shadow-[0_10px_30px_rgba(36,18,11,0.05)] hover:border-[#24120B]/25 hover:bg-white'
                }`}
              >
                {/* Top Badges */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: isSelected ? variant.accentColor : '#FAF1E4',
                      color: isSelected ? variant.accentTextColor : '#5B392A',
                    }}
                  >
                    {isSelected ? (isDocked ? '3D Traveller Docked' : 'Active Traveller') : variant.packFormat}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectVariant(idx)}
                    aria-label={`Spotlight ${variant.name} in 3D`}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      isSelected
                        ? 'bg-[#24120B]/8 text-[#24120B]'
                        : 'bg-transparent text-[#5B392A] hover:bg-[#24120B]/8'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{isSelected ? '3D Active' : 'View in 3D'}</span>
                  </button>
                </div>

                {/* 3D Landing Stage Slot */}
                <div
                  ref={(el) => {
                    if (isSelected) {
                      selectedCardSlotRef.current = el;
                    }
                  }}
                  data-traveller-slot={variant.id}
                  onClick={() => onSelectVariant(idx)}
                  className="relative my-3 flex h-52 w-full cursor-pointer items-center justify-center rounded-2xl transition-colors sm:h-56"
                  style={{
                    background: `radial-gradient(circle at 50% 52%, ${variant.glowColor}24 0%, #FAF1E4 82%)`,
                  }}
                >
                  {/* Ground shadow */}
                  <div
                    className="pointer-events-none absolute bottom-3 h-4 w-32 rounded-full bg-[#24120B]/15 blur-md"
                    aria-hidden="true"
                  />

                  {/* Keep 2D image hidden on selected slot when WebGL is active so 3D traveller lands cleanly */}
                  <img
                    src={variant.frontImage}
                    alt={variant.fullName}
                    loading="lazy"
                    className={`h-44 w-auto object-contain drop-shadow-[0_14px_24px_rgba(36,18,11,0.18)] transition-all duration-300 group-hover:scale-105 ${
                      isSelected && !webglFailed ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                </div>

                {/* Info & Actions */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-2xl font-bold tracking-tight text-[#24120B]">
                        {variant.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#5B392A]">
                        {variant.fillingNote}
                      </p>
                    </div>
                    <div className="text-right">
                      {variant.verifiedPricePkr !== null ? (
                        <div>
                          <span className="font-display text-xl font-bold text-[#24120B]">
                            Rs. {variant.verifiedPricePkr}
                          </span>
                          {variant.verifiedWeight && (
                            <p className="text-[11px] font-semibold text-[#5B392A]">
                              {variant.verifiedWeight}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="inline-block rounded-full bg-[#FAF1E4] px-2.5 py-1 text-[11px] font-bold text-[#5B392A]">
                          Demo Classic
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => onAddToCart(variant, e.currentTarget)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition hover:opacity-95 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D41418]"
                      style={{
                        backgroundColor: variant.accentColor,
                        color: variant.accentTextColor,
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add to Demo Bag</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onInspectVariant(variant)}
                      aria-label={`Inspect ${variant.name} ingredients and facts`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#24120B]/15 bg-[#FAF1E4]/70 px-3 py-2.5 text-xs font-bold text-[#24120B] transition hover:bg-[#FAF1E4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D41418]"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Facts</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
