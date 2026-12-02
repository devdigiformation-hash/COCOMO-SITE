import { useEffect, useState } from 'react';
import type { CocomoVariant } from '../data/cocomoCatalog';

export interface RadialStageBackdropProps {
  variant: CocomoVariant;
  reducedMotion: boolean;
}

interface Ripple {
  id: number;
  bgColor: string;
  bgDeep: string;
}

export function RadialStageBackdrop({ variant, reducedMotion }: RadialStageBackdropProps) {
  const [baseLayer, setBaseLayer] = useState({ bgColor: variant.bgColor, bgDeep: variant.bgDeep });
  const [activeRipple, setActiveRipple] = useState<Ripple | null>(null);

  useEffect(() => {
    if (variant.bgColor === baseLayer.bgColor) return;

    if (reducedMotion) {
      setBaseLayer({ bgColor: variant.bgColor, bgDeep: variant.bgDeep });
      setActiveRipple(null);
      return;
    }

    const id = Date.now();
    setActiveRipple({ id, bgColor: variant.bgColor, bgDeep: variant.bgDeep });

    const timer = window.setTimeout(() => {
      setBaseLayer({ bgColor: variant.bgColor, bgDeep: variant.bgDeep });
      setActiveRipple(null);
    }, 680);

    return () => window.clearTimeout(timer);
  }, [variant.bgColor, variant.bgDeep, baseLayer.bgColor, reducedMotion]);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Settled base background */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 44%, ${baseLayer.bgColor} 0%, ${baseLayer.bgDeep} 100%)`,
        }}
      />

      {/* Expanding radial reveal when variant switches */}
      {activeRipple && (
        <div
          key={activeRipple.id}
          className="absolute inset-0 animate-[cocomoRadialReveal_0.66s_cubic-bezier(0.22,1,0.36,1)_forwards]"
          style={{
            background: `radial-gradient(circle at 50% 44%, ${activeRipple.bgColor} 0%, ${activeRipple.bgDeep} 100%)`,
          }}
        />
      )}

      {/* Soft biscuit-warm vignette & specular spotlight behind center 3D packet */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 46%, ${variant.glowColor}26 0%, transparent 48%)`,
        }}
      />

      <style>{`
        @keyframes cocomoRadialReveal {
          0% { clip-path: circle(4% at 50% 48%); }
          100% { clip-path: circle(150% at 50% 48%); }
        }
      `}</style>
    </div>
  );
}
