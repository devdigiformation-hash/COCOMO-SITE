import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, CheckCircle2 } from 'lucide-react';
import type { CocomoVariant } from '../data/cocomoCatalog';

export interface CartItem {
  readonly key: string;
  readonly kind: 'single' | 'bundle';
  readonly title: string;
  readonly variants: readonly CocomoVariant[];
  readonly quantity: number;
}

export interface DemoCartDrawerProps {
  open: boolean;
  items: readonly CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function DemoCartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: DemoCartDrawerProps) {
  const [demoNoticeShown, setDemoNoticeShown] = useState(false);

  useEffect(() => {
    setDemoNoticeShown(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  let verifiedPkrTotal = 0;
  let hasUnpricedDemoItems = false;
  for (const item of items) {
    for (const v of item.variants) {
      if (v.verifiedPricePkr !== null) {
        verifiedPkrTotal += v.verifiedPricePkr * item.quantity;
      } else {
        hasUnpricedDemoItems = true;
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cocomo demo bag"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col justify-between bg-[#FFF8EE] text-[#24120B] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#24120B]/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#D41418]" />
            <div>
              <h2 className="font-display text-xl font-bold">Demo Bag</h2>
              <p className="text-[11px] font-semibold text-[#5B392A]">
                Portfolio Showcase Cart · No Live Checkout
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#24120B]/8 text-[#24120B] transition hover:bg-[#24120B] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <img
                src="/assets/particles/biscuit-1.webp"
                alt=""
                className="mb-3 h-16 w-16 opacity-60"
              />
              <p className="font-display text-xl font-bold">Your Demo Bag is Empty</p>
              <p className="mt-1 max-w-xs text-xs text-[#5B392A]">
                Add any verified Bisconni Cocomo pack or build a custom 3-pack bundle below.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const lead = item.variants[0];
                const itemPkr = item.variants.reduce(
                  (sum, v) => sum + (v.verifiedPricePkr ?? 0),
                  0
                );
                const allItemPriced = item.variants.every((v) => v.verifiedPricePkr !== null);

                return (
                  <li
                    key={item.key}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#24120B]/10 bg-white p-3.5 shadow-xs"
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#FAF1E4] p-1.5">
                      <img
                        src={lead.frontImage}
                        alt={item.title}
                        className="h-full w-auto object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-display truncate text-base font-bold text-[#24120B]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] font-medium text-[#5B392A]">
                        {item.kind === 'bundle'
                          ? item.variants.map((v) => v.name).join(' + ')
                          : lead.retailBadge}
                      </p>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#24120B]/15 bg-[#FAF1E4] px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.title}`}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-white"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-4 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label={`Increase quantity of ${item.title}`}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-xs font-extrabold text-[#24120B]">
                          {allItemPriced
                            ? `Rs. ${itemPkr * item.quantity}`
                            : itemPkr > 0
                              ? `Rs. ${itemPkr * item.quantity}+`
                              : 'Demo Item'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label={`Remove ${item.title}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#5B392A] transition hover:bg-[#D41418]/10 hover:text-[#D41418]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#24120B]/10 bg-white px-6 py-5">
          {demoNoticeShown && (
            <div className="mb-4 flex items-start gap-2 rounded-2xl border border-[#157F3C]/30 bg-[#157F3C]/10 p-3 text-xs text-[#125B2D]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>Demo Showcase Notice:</strong> This is a DigiFormation portfolio concept—no
                real order was placed and no payment was processed. Buy authentic Cocomo from
                Pakistani retailers or{' '}
                <a
                  href="https://www.bisconni.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  bisconni.com
                </a>
                .
              </p>
            </div>
          )}

          <div className="flex items-center justify-between text-sm font-bold">
            <span>Verified Retail Subtotal</span>
            <span>
              {items.length === 0
                ? 'Rs. 0'
                : hasUnpricedDemoItems && verifiedPkrTotal === 0
                  ? 'Demo Only'
                  : hasUnpricedDemoItems
                    ? `Rs. ${verifiedPkrTotal} + Demo items`
                    : `Rs. ${verifiedPkrTotal} PKR`}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => setDemoNoticeShown(true)}
              className="flex-1 rounded-xl bg-[#D41418] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#b51014] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Simulate Demo Order
            </button>

            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="rounded-xl border border-[#24120B]/15 px-3.5 py-3 text-xs font-bold text-[#5B392A] hover:bg-[#FAF1E4]"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
