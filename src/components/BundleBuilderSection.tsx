import { Check, Package, Plus, RotateCcw, ShoppingBag, X } from 'lucide-react';
import { COCOMO_VARIANTS, type CocomoVariant } from '../data/cocomoCatalog';

export interface BundleBuilderSectionProps {
  bundleSlots: CocomoVariant[];
  onAddSlot: (variant: CocomoVariant) => void;
  onRemoveSlot: (slotIndex: number) => void;
  onClearBundle: () => void;
  onCommitBundleToCart: (slots: CocomoVariant[], sourceEl: HTMLElement | null) => void;
}

export function BundleBuilderSection({
  bundleSlots,
  onAddSlot,
  onRemoveSlot,
  onClearBundle,
  onCommitBundleToCart,
}: BundleBuilderSectionProps) {
  const isComplete = bundleSlots.length === 3;
  const allPriced =
    bundleSlots.length > 0 && bundleSlots.every((v) => v.verifiedPricePkr !== null);
  const pricedSum = bundleSlots.reduce((acc, v) => acc + (v.verifiedPricePkr ?? 0), 0);

  return (
    <section
      id="build-a-pack"
      className="relative z-10 w-full bg-gradient-to-b from-[#FFF8EE] via-[#F2DFC6] to-[#EAD0A8] py-20 text-[#24120B] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Pick 3 verified packs */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#24120B] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#FFF8EE]">
              <Package className="h-3.5 w-3.5 text-[#F7C927]" />
              <span>3-Pack Builder · Demo</span>
            </span>

            <h2 className="font-display mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              BUILD YOUR 3-PACK
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#5B392A] sm:text-base">
              Choose any three genuine Bisconni Cocomo packs—repeat your favorite or mix flavours
              across the verified lineup. Demo showcase builder with zero invented discounts.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {COCOMO_VARIANTS.map((variant) => {
                const countInBundle = bundleSlots.filter((s) => s.id === variant.id).length;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={isComplete}
                    onClick={() => onAddSlot(variant)}
                    className={`group relative flex flex-col items-center rounded-2xl border p-3.5 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D41418] ${
                      isComplete
                        ? 'cursor-not-allowed border-[#24120B]/10 bg-white/55 opacity-70'
                        : 'border-[#24120B]/12 bg-white/90 shadow-sm hover:-translate-y-0.5 hover:border-[#24120B]/30 hover:bg-white hover:shadow-md'
                    }`}
                  >
                    {countInBundle > 0 && (
                      <span
                        className="absolute top-2.5 right-2.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold"
                        style={{
                          backgroundColor: variant.accentColor,
                          color: variant.accentTextColor,
                        }}
                      >
                        ×{countInBundle}
                      </span>
                    )}

                    <img
                      src={variant.frontImage}
                      alt={variant.fullName}
                      loading="lazy"
                      className="h-28 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="font-display mt-2.5 text-base font-bold text-[#24120B]">
                      {variant.name}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold text-[#5B392A]">
                      {variant.verifiedPricePkr !== null
                        ? `${variant.verifiedWeight ?? ''} · Rs. ${variant.verifiedPricePkr}`
                        : 'Classic Demo Pack'}
                    </span>

                    {!isComplete && (
                      <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAF1E4] px-2.5 py-1 text-[11px] font-bold text-[#24120B] group-hover:bg-[#24120B] group-hover:text-white">
                        <Plus className="h-3 w-3" />
                        <span>Add Slot</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Live 3-Pack Tray */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#24120B]/15 bg-white/92 p-6 shadow-[0_24px_60px_rgba(36,18,11,0.1)] backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#5B392A]">
                    Your Custom Trio
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#24120B]">
                    {bundleSlots.length} / 3 Packs Selected
                  </h3>
                </div>

                {isComplete ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#157F3C] px-3 py-1 text-xs font-bold text-white">
                    <Check className="h-3.5 w-3.5" />
                    <span>Bundle Ready</span>
                  </span>
                ) : (
                  <span className="rounded-full bg-[#FAF1E4] px-3 py-1 text-xs font-bold text-[#5B392A]">
                    Pick {3 - bundleSlots.length} more
                  </span>
                )}
              </div>

              {/* 3 Slots */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[0, 1, 2].map((slotIdx) => {
                  const item = bundleSlots[slotIdx];
                  return (
                    <div
                      key={slotIdx}
                      className={`relative flex h-36 flex-col items-center justify-center rounded-2xl border-2 p-2 transition ${
                        item
                          ? 'border-[#24120B]/20 bg-[#FFF8EE]'
                          : 'border-dashed border-[#24120B]/20 bg-[#FAF1E4]/50'
                      }`}
                    >
                      {item ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onRemoveSlot(slotIdx)}
                            aria-label={`Remove ${item.name} from slot ${slotIdx + 1}`}
                            className="absolute top-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#24120B]/10 text-[#24120B] transition hover:bg-[#D41418] hover:text-white focus:outline-none"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <img
                            src={item.frontImage}
                            alt={item.fullName}
                            className="h-20 w-auto object-contain drop-shadow-sm"
                          />
                          <span className="mt-1.5 line-clamp-1 text-[11px] font-bold text-[#24120B]">
                            {item.name}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-[#5B392A]/60">
                          Slot 0{slotIdx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Honest Price / Demo Summary */}
              <div className="mt-5 rounded-2xl bg-[#FAF1E4] p-4 text-xs">
                <div className="flex items-center justify-between font-bold text-[#24120B]">
                  <span>Bundle Estimate (Demo)</span>
                  <span>
                    {bundleSlots.length === 0
                      ? '—'
                      : allPriced
                        ? `Rs. ${pricedSum} PKR`
                        : pricedSum > 0
                          ? `Rs. ${pricedSum}+ · Mixed Demo`
                          : 'Demo Showcase Pack'}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#5B392A]">
                  {allPriced
                    ? 'Exact sum of verified Naheed.pk retail prices. Demo cart only—no checkout connected.'
                    : 'Only verified retail SKUs (Triple Chocolate Rs. 50, Nutty Choc Rs. 20) display PKR prices; archival Bisconni flavours are priced on physical packs.'}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!isComplete}
                  onClick={(e) => onCommitBundleToCart(bundleSlots, e.currentTarget)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D41418] ${
                    isComplete
                      ? 'bg-[#D41418] text-white shadow-md hover:bg-[#b51014] active:scale-[0.98]'
                      : 'cursor-not-allowed bg-[#24120B]/15 text-[#24120B]/45'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add 3-Pack to Demo Bag</span>
                </button>

                <button
                  type="button"
                  disabled={bundleSlots.length === 0}
                  onClick={onClearBundle}
                  aria-label="Clear 3-pack selection"
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#24120B]/15 bg-white px-3.5 py-3 text-xs font-bold text-[#24120B] transition hover:bg-[#FAF1E4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
