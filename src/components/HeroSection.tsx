import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause, ArrowDown } from 'lucide-react';
import { COCOMO_VARIANTS, type CocomoVariant } from '../data/cocomoCatalog';
import type { CocomoScene } from '../three/CocomoScene';
import { RadialStageBackdrop } from './RadialStageBackdrop';

export interface HeroSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  activeIndex: number;
  activeVariant: CocomoVariant;
  autoplay: boolean;
  introVisible: boolean;
  reducedMotion: boolean;
  webglFailed: boolean;
  sceneInstance: CocomoScene | null;
  onSelectIndex: (index: number) => void;
  onToggleAutoplay: () => void;
  onInspectVariant: (variant: CocomoVariant) => void;
}

export function HeroSection({
  sectionRef,
  activeIndex,
  activeVariant,
  autoplay,
  introVisible,
  reducedMotion,
  webglFailed,
  sceneInstance,
  onSelectIndex,
  onToggleAutoplay,
  onInspectVariant,
}: HeroSectionProps) {
  const dragStartRef = useRef<{ startX: number; lastX: number; startY: number; moved: boolean } | null>(null);
  const isHoveringRef = useRef(false);
  const manualCooldownRef = useRef(0);

  const selectManual = useCallback(
    (nextIdx: number) => {
      manualCooldownRef.current = Date.now() + 10000;
      onSelectIndex(nextIdx);
    },
    [onSelectIndex]
  );

  // Autoplay when enabled, visible, intro dismissed, outside manual cooldown, and not reduced-motion
  useEffect(() => {
    if (!autoplay || reducedMotion || introVisible) return;
    const id = window.setInterval(() => {
      if (
        !document.hidden &&
        !isHoveringRef.current &&
        Date.now() > manualCooldownRef.current &&
        window.scrollY < window.innerHeight * 0.45
      ) {
        onSelectIndex((activeIndex + 1) % COCOMO_VARIANTS.length);
      }
    }, 6500);
    return () => window.clearInterval(id);
  }, [autoplay, reducedMotion, introVisible, activeIndex, onSelectIndex]);

  // Keyboard arrow navigation when hero is in focus/top viewport
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (window.scrollY > window.innerHeight * 0.8) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectManual((activeIndex + 1) % COCOMO_VARIANTS.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectManual((activeIndex - 1 + COCOMO_VARIANTS.length) % COCOMO_VARIANTS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, selectManual]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragStartRef.current = { startX: e.clientX, lastX: e.clientX, startY: e.clientY, moved: false };
    sceneInstance?.startDrag();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    sceneInstance?.setPointerNdc(ndcX, ndcY);

    if (dragStartRef.current) {
      const totalDx = e.clientX - dragStartRef.current.startX;
      const totalDy = e.clientY - dragStartRef.current.startY;
      const stepDx = e.clientX - dragStartRef.current.lastX;
      dragStartRef.current.lastX = e.clientX;
      if (Math.abs(totalDx) > 8 && Math.abs(totalDx) >= Math.abs(totalDy)) {
        dragStartRef.current.moved = true;
        sceneInstance?.dragByPixels(stepDx);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const wasDrag = dragStartRef.current.moved;
    dragStartRef.current = null;

    if (wasDrag) {
      const snapped = sceneInstance?.endDrag();
      if (typeof snapped === 'number') {
        selectManual(snapped);
      }
    } else {
      sceneInstance?.endDrag();
      const picked = sceneInstance?.pickVariantAtClientPoint(e.clientX, e.clientY);
      if (typeof picked === 'number') {
        if (picked === activeIndex) {
          onInspectVariant(activeVariant);
        } else {
          selectManual(picked);
        }
      }
    }
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
        if (dragStartRef.current) {
          dragStartRef.current = null;
          sceneInstance?.endDrag();
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragStartRef.current = null;
        sceneInstance?.endDrag();
      }}
      className="hero-drag-surface relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-24 pb-4 [@media(max-height:500px)]:pt-16 [@media(max-height:500px)]:pb-2 sm:pt-24 sm:pb-8"
      style={{ color: activeVariant.textColor }}
    >
      <RadialStageBackdrop variant={activeVariant} reducedMotion={reducedMotion} />

      {/* Top Editorial Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-start justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <div className="max-w-[66%] sm:max-w-md [@media(max-height:500px)]:max-w-xs">
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm sm:gap-2 sm:px-3 sm:py-1 sm:text-[11px]"
            style={{ backgroundColor: activeVariant.pillBg }}
          >
            <img
              src="/assets/brand/bisconni-logo.webp"
              alt="Bisconni"
              className="h-3.5 w-auto object-contain sm:h-4"
            />
            <span className="truncate">· Verified Lineup</span>
          </div>

          <h1 className="font-display mt-1.5 text-2xl leading-[1.02] font-bold tracking-tight sm:mt-2.5 sm:text-5xl lg:text-6xl [@media(max-height:500px)]:text-2xl">
            {activeVariant.name}
          </h1>
          <p
            className="mt-1 text-[11px] font-medium sm:mt-1.5 sm:text-sm md:text-base [@media(max-height:500px)]:hidden"
            style={{ color: activeVariant.mutedTextColor }}
          >
            {activeVariant.tagline}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end text-right">
          <span
            className="font-display text-xl font-bold tabular-nums sm:text-3xl"
            aria-live="polite"
          >
            {String(activeIndex + 1).padStart(2, '0')}
            <span className="opacity-40"> / {String(COCOMO_VARIANTS.length).padStart(2, '0')}</span>
          </span>
          <span
            className="mt-1 max-w-[145px] truncate rounded-full px-2 py-0.5 text-[10px] font-semibold sm:max-w-none sm:px-2.5 sm:text-[11px]"
            style={{ backgroundColor: activeVariant.pillBg }}
          >
            {activeVariant.retailBadge}
          </span>
        </div>
      </div>

      {/* Non-WebGL Graceful Fallback Stage */}
      {webglFailed ? (
        <div className="relative z-20 mx-auto my-auto flex w-full max-w-4xl items-center justify-center gap-4 px-4 py-8">
          {COCOMO_VARIANTS.map((v, idx) => {
            const isCenter = idx === activeIndex;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`transition-all duration-500 focus:outline-none ${
                  isCenter
                    ? 'z-20 scale-105 opacity-100 drop-shadow-[0_24px_38px_rgba(0,0,0,0.35)]'
                    : 'hidden scale-75 opacity-55 hover:opacity-80 sm:block'
                }`}
              >
                <img
                  src={v.frontImage}
                  alt={v.fullName}
                  className={`${isCenter ? 'h-60 sm:h-72' : 'h-44'} w-auto object-contain`}
                />
              </button>
            );
          })}
        </div>
      ) : (
        /* Clear middle breathing room for the 3D WebGL Arc Carousel */
        <div className="pointer-events-none relative z-10 min-h-[34svh] sm:min-h-[42svh] [@media(max-height:500px)]:min-h-[110px]" />
      )}

      {/* Bottom Carousel Controls & Variant Switcher */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Prev / Play-Pause / Next */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                selectManual((activeIndex - 1 + COCOMO_VARIANTS.length) % COCOMO_VARIANTS.length)
              }
              aria-label="Previous Cocomo flavour"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927]"
              style={{ backgroundColor: activeVariant.pillBg }}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onToggleAutoplay}
              aria-label={autoplay ? 'Pause carousel autoplay' : 'Play carousel autoplay'}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold backdrop-blur-md transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927]"
              style={{ backgroundColor: activeVariant.pillBg }}
            >
              {autoplay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoplay ? 'Auto' : 'Paused'}</span>
            </button>

            <button
              type="button"
              onClick={() => selectManual((activeIndex + 1) % COCOMO_VARIANTS.length)}
              aria-label="Next Cocomo flavour"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927]"
              style={{ backgroundColor: activeVariant.pillBg }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Scroll Prompt & Quick Inspect */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onInspectVariant(activeVariant)}
              className="rounded-full px-4 py-2 text-xs font-bold shadow-sm transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927]"
              style={{
                backgroundColor: activeVariant.accentColor,
                color: activeVariant.accentTextColor,
              }}
            >
              Pack Facts
            </button>
            <a
              href="#inside"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold backdrop-blur-md transition hover:opacity-90"
              style={{ backgroundColor: activeVariant.pillBg }}
            >
              <span>Scroll Story</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            </a>
          </div>
        </div>

        {/* Flavour Selector Pills */}
        <div
          role="tablist"
          aria-label="Cocomo verified flavours"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {COCOMO_VARIANTS.map((v, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={v.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => selectManual(idx)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927] ${
                  active ? 'shadow-md' : 'opacity-75 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: active ? activeVariant.accentColor : activeVariant.pillBg,
                  color: active ? activeVariant.accentTextColor : activeVariant.textColor,
                }}
              >
                {v.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
