import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

export interface IntroCurtainProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export function IntroCurtain({ reducedMotion, onComplete }: IntroCurtainProps) {
  const [phase, setPhase] = useState<'enter' | 'exit'>('enter');

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const exitTimer = window.setTimeout(() => setPhase('exit'), 1400);
    const doneTimer = window.setTimeout(() => onComplete(), 1900);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [reducedMotion, onComplete]);

  if (reducedMotion) return null;

  return (
    <div
      role="dialog"
      aria-label="Cocomo intro reveal"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#2A110B] text-[#FFF8EE] transition-all duration-500 ${
        phase === 'exit' ? 'pointer-events-none opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(212, 20, 24, 0.42) 0%, rgba(42, 17, 11, 0) 62%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="mb-5 flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wider uppercase text-[#F7C927]">
          <img
            src="/assets/brand/bisconni-logo.webp"
            alt="Bisconni"
            className="h-5 w-auto object-contain"
          />
          <span>Showcase Concept</span>
        </div>

        <div className="relative mb-6 flex items-center justify-center">
          <img
            src="/assets/particles/biscuit-1.webp"
            alt=""
            className="h-16 w-16 animate-bounce object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
          />
          <img
            src="/assets/packs/double-chocolate-front.webp"
            alt="Bisconni Cocomo Double Chocolate Pack"
            className="-ml-4 h-36 w-auto object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.55)] transition-transform duration-700"
          />
        </div>

        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          COCOMO
        </h1>
        <p className="mt-2 text-sm font-medium text-[#E8CFC0] sm:text-base">
          Uncommonly Made, Uncommonly Good · A DigiFormation Experience
        </p>

        <button
          type="button"
          disabled={phase === 'exit'}
          onClick={onComplete}
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-[#2A110B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927] disabled:pointer-events-none"
        >
          <span>Skip Intro</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
