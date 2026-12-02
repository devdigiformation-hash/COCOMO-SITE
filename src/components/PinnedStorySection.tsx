import type { CocomoVariant } from '../data/cocomoCatalog';

export interface PinnedStorySectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  activeVariant: CocomoVariant;
  storyBeatIndex: number;
  storyProgress: number;
  webglFailed: boolean;
}

export function PinnedStorySection({
  sectionRef,
  activeVariant,
  storyBeatIndex,
  storyProgress,
  webglFailed,
}: PinnedStorySectionProps) {
  const beat = activeVariant.storyBeats[storyBeatIndex] ?? activeVariant.storyBeats[0];

  const jumpToBeat = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetScroll = top + scrollable * ((idx + 0.35) / 4);
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  return (
    <section
      id="inside"
      ref={sectionRef}
      aria-label="Cocomo pinned product story"
      className="relative z-10 h-[400vh] w-full bg-gradient-to-b from-[#FAF1E4] via-[#FFF8EE] to-[#FAF1E4] text-[#24120B]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-end overflow-hidden pt-16 pb-3 md:justify-center md:pt-20 md:pb-8">
        {/* Soft editorial accent wash */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25 transition-colors duration-500"
          style={{
            background: `radial-gradient(circle at 74% 48%, ${activeVariant.glowColor}38 0%, transparent 56%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-30 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-4 px-4 sm:px-6 md:grid-cols-12 md:gap-6 lg:px-8">
          {/* Story Copy Card */}
          <div className="md:col-span-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#24120B]/10 bg-white/88 p-4 shadow-[0_20px_50px_rgba(36,18,11,0.08)] backdrop-blur-md sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider sm:px-3 sm:py-1 sm:text-[11px]"
                  style={{
                    backgroundColor: activeVariant.accentColor,
                    color: activeVariant.accentTextColor,
                  }}
                >
                  <span>Step {beat.step}</span>
                  <span>·</span>
                  <span>{beat.badge}</span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B392A] sm:text-xs">
                  {activeVariant.name}
                </span>
              </div>

              <p className="mt-2.5 text-[11px] font-bold uppercase tracking-widest text-[#8B4C1A] sm:mt-4 sm:text-xs">
                {beat.eyecatch}
              </p>
              <h2 className="font-display mt-1 text-xl leading-[1.08] font-bold tracking-tight text-[#24120B] sm:text-3xl lg:text-4xl">
                {beat.headline}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4C2F23] sm:mt-3 sm:text-base">
                {beat.body}
              </p>

              {/* Verified Highlights */}
              <div className="mt-3 hidden flex-wrap gap-1.5 border-t border-[#24120B]/10 pt-3 sm:flex sm:gap-2">
                {activeVariant.verifiedHighlights.map((fact) => (
                  <span
                    key={fact}
                    className="rounded-full bg-[#FAF1E4] px-3 py-1 text-[11px] font-semibold text-[#4C2F23]"
                  >
                    {fact}
                  </span>
                ))}
              </div>

              {/* 4-Beat Progress Selector */}
              <div className="mt-5 flex items-center gap-2">
                {activeVariant.storyBeats.map((b, idx) => {
                  const isCurrent = idx === storyBeatIndex;
                  const fillWidth =
                    idx < storyBeatIndex
                      ? '100%'
                      : idx > storyBeatIndex
                        ? '0%'
                        : `${Math.min(100, Math.max(12, ((storyProgress * 4 - idx) * 100)))}%`;
                  return (
                    <button
                      key={b.step}
                      type="button"
                      onClick={() => jumpToBeat(idx)}
                      aria-label={`Jump to story step ${b.step}: ${b.eyecatch}`}
                      className="group flex flex-1 flex-col gap-1.5 py-1 text-left focus:outline-none"
                    >
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#24120B]/12">
                        <div
                          className="h-full rounded-full transition-all duration-150"
                          style={{
                            width: fillWidth,
                            backgroundColor: isCurrent ? activeVariant.accentColor : '#5B392A',
                          }}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isCurrent ? 'text-[#24120B]' : 'text-[#5B392A]/60 group-hover:text-[#24120B]'
                        }`}
                      >
                        {b.step}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Stage: non-WebGL fallback or open 3D breathing space */}
          <div className="hidden md:col-span-6 md:flex md:items-center md:justify-center lg:col-span-7">
            {webglFailed && (
              <div className="relative flex flex-col items-center">
                <img
                  src={
                    storyBeatIndex === 1 && activeVariant.hasAuthenticBack && activeVariant.backImage
                      ? activeVariant.backImage
                      : activeVariant.frontImage
                  }
                  alt={activeVariant.fullName}
                  className="h-80 w-auto object-contain drop-shadow-[0_24px_45px_rgba(36,18,11,0.22)] transition-all duration-500"
                />
                {storyBeatIndex === 1 && !activeVariant.hasAuthenticBack && (
                  <span className="mt-2 rounded-full bg-[#24120B]/8 px-3 py-1 text-xs font-semibold text-[#5B392A]">
                    Front-only verified asset · Reverse kept neutral
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
