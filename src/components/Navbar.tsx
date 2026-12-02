import { ShoppingBag, Sparkles } from 'lucide-react';
import type { CocomoVariant } from '../data/cocomoCatalog';

export interface NavbarProps {
  activeVariant: CocomoVariant;
  inHero: boolean;
  cartCount: number;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onOpenCart: () => void;
  cartButtonRef: React.RefObject<HTMLButtonElement | null>;
}

const NAV_LINKS = [
  { href: '#experience', label: 'Experience' },
  { href: '#inside', label: 'Inside' },
  { href: '#products', label: 'Products' },
  { href: '#build-a-pack', label: 'Build a Pack' },
];

export function Navbar({
  activeVariant,
  inHero,
  cartCount,
  reducedMotion,
  onToggleReducedMotion,
  onOpenCart,
  cartButtonRef,
}: NavbarProps) {
  const useLightText = inHero && !activeVariant.isLightBackdrop;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        inHero
          ? 'bg-transparent'
          : 'border-b border-[#24120B]/10 bg-[#FFF8EE]/85 backdrop-blur-md shadow-[0_6px_24px_rgba(36,18,11,0.06)]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand + DigiFormation micro-label */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <a
            href="#experience"
            className={`font-display flex items-center gap-2 text-xl font-bold tracking-tight transition-colors sm:text-2xl ${
              useLightText ? 'text-[#FFF8EE]' : 'text-[#24120B]'
            }`}
          >
            <span
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold shadow-sm"
              style={{
                backgroundColor: activeVariant.accentColor,
                color: activeVariant.accentTextColor,
              }}
            >
              C
            </span>
            <span>COCOMO</span>
          </a>

          <a
            href="https://www.digiformation.co.uk"
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition xl:inline-flex ${
              useLightText
                ? 'bg-white/12 text-[#FFF8EE]/90 hover:bg-white/20'
                : 'bg-[#24120B]/8 text-[#5B392A] hover:bg-[#24120B]/15'
            }`}
            title="Concept web showcase by DigiFormation"
          >
            <span>A DigiFormation Experience</span>
          </a>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 md:flex lg:gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D41418] lg:px-3.5 lg:text-sm ${
                useLightText
                  ? 'text-[#FFF8EE]/90 hover:bg-white/14 hover:text-white'
                  : 'text-[#24120B]/85 hover:bg-[#24120B]/8 hover:text-[#24120B]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            title={reducedMotion ? 'Motion reduced (click to enable full motion)' : 'Reduce motion'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D41418] sm:px-3 ${
              useLightText
                ? 'border border-white/20 bg-white/10 text-[#FFF8EE] hover:bg-white/20'
                : 'border border-[#24120B]/15 bg-white/75 text-[#24120B] hover:bg-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{reducedMotion ? 'Motion: Calm' : 'Motion: Full'}</span>
          </button>

          <button
            ref={cartButtonRef}
            type="button"
            onClick={onOpenCart}
            aria-label={`Open demo bag (${cartCount} items)`}
            className="inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-bold shadow-sm transition hover:scale-[1.03] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927] sm:px-4 sm:text-sm"
            style={{
              backgroundColor: activeVariant.accentColor,
              color: activeVariant.accentTextColor,
            }}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span className="hidden xs:inline sm:inline">Demo Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-black/20 px-1.5 text-[11px] font-extrabold text-white">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Compact sub-nav on narrow portrait phones */}
      <nav
        aria-label="Mobile section navigation"
        className={`flex items-center justify-center gap-1 overflow-x-auto px-3 pb-2 md:hidden ${
          useLightText ? 'text-[#FFF8EE]/90' : 'text-[#24120B]/85'
        }`}
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              useLightText ? 'hover:bg-white/15' : 'hover:bg-[#24120B]/10'
            }`}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
