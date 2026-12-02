import { useEffect, useState } from 'react';
import { ExternalLink, Plus, RotateCw, X } from 'lucide-react';
import type { CocomoVariant } from '../data/cocomoCatalog';

export interface ProductDetailModalProps {
  variant: CocomoVariant | null;
  onClose: () => void;
  onAddToCart: (variant: CocomoVariant, sourceEl: HTMLElement | null) => void;
}

export function ProductDetailModal({ variant, onClose, onAddToCart }: ProductDetailModalProps) {
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    setShowBack(false);
  }, [variant?.id]);

  useEffect(() => {
    if (!variant) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [variant, onClose]);

  if (!variant) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${variant.fullName} verified details`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#24120B]/15 bg-[#FFF8EE] p-6 text-[#24120B] shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pack facts"
          className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#24120B]/8 text-[#24120B] transition hover:bg-[#24120B] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D41418]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Image Preview */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#FAF1E4] p-5 md:col-span-5">
            <img
              src={
                showBack && variant.hasAuthenticBack && variant.backImage
                  ? variant.backImage
                  : variant.frontImage
              }
              alt={`${variant.fullName} ${showBack ? 'back' : 'front'}`}
              className="h-64 w-auto object-contain drop-shadow-[0_18px_32px_rgba(36,18,11,0.2)]"
            />
            {variant.hasAuthenticBack && variant.backImage ? (
              <button
                type="button"
                onClick={() => setShowBack((s) => !s)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#24120B]/15 bg-white px-4 py-1.5 text-xs font-bold text-[#24120B] transition hover:bg-[#24120B] hover:text-white"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>{showBack ? 'View Front Pack' : 'Flip to Verified Back'}</span>
              </button>
            ) : (
              <span className="mt-3 text-center text-[11px] font-semibold text-[#5B392A]">
                Front-only official asset · Reverse stays neutral foil
              </span>
            )}
          </div>

          {/* Facts & Verified Info */}
          <div className="flex flex-col justify-between md:col-span-7">
            <div>
              <span
                className="inline-block rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                style={{
                  backgroundColor: variant.accentColor,
                  color: variant.accentTextColor,
                }}
              >
                {variant.retailBadge}
              </span>

              <h3 className="font-display mt-2.5 text-3xl font-bold tracking-tight">
                {variant.fullName}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#5B392A]">{variant.tagline}</p>

              {/* Ingredients */}
              <div className="mt-4 rounded-2xl border border-[#24120B]/10 bg-white p-3.5 text-xs">
                <p className="font-extrabold uppercase tracking-wider text-[#8B4C1A]">
                  Verified Label Ingredients
                </p>
                <p className="mt-1 leading-relaxed text-[#4C2F23]">
                  {variant.ingredients ??
                    'Official wrapper listed on bisconni.com. Specific ingredient breakdown varies by flavour pack; see physical Bisconni pack label.'}
                </p>
                {variant.allergens && (
                  <p className="mt-2 font-bold text-[#24120B]">{variant.allergens}</p>
                )}
              </div>

              {/* Nutrition Table (Only when directly photographed/verified) */}
              {variant.nutritionPer100g && (
                <div className="mt-4 rounded-2xl border border-[#24120B]/10 bg-white p-3.5 text-xs">
                  <p className="font-extrabold uppercase tracking-wider text-[#8B4C1A]">
                    Nutritional Information (Per 100g · From Pack)
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
                    {variant.nutritionPer100g.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between border-b border-[#24120B]/8 py-1"
                      >
                        <span className="font-medium text-[#5B392A]">{row.label}</span>
                        <span className="font-bold text-[#24120B]">{row.per100g}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Provenance */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5B392A]">
                <span>Source: {variant.sourceName}</span>
                <a
                  href={variant.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#24120B] underline hover:text-[#D41418]"
                >
                  <span>Verify Source</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  onAddToCart(variant, e.currentTarget);
                  onClose();
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-md transition hover:opacity-95"
                style={{
                  backgroundColor: variant.accentColor,
                  color: variant.accentTextColor,
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Add to Demo Bag</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
