import { useEffect, useState } from 'react';

export interface FlightPulse {
  id: number;
  image: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface FlyToCartLayerProps {
  pulses: readonly FlightPulse[];
  onFinishPulse: (id: number) => void;
}

function FlyingPacket({
  pulse,
  onDone,
}: {
  pulse: FlightPulse;
  onDone: (id: number) => void;
}) {
  const [launched, setLaunched] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setLaunched(true));
    const timer = window.setTimeout(() => onDone(pulse.id), 620);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [pulse.id, onDone]);

  const dx = pulse.endX - pulse.startX;
  const dy = pulse.endY - pulse.startY;

  return (
    <img
      src={pulse.image}
      alt=""
      aria-hidden="true"
      className="pointer-events-none fixed z-[65] h-16 w-auto object-contain drop-shadow-lg transition-all duration-[580ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        left: pulse.startX,
        top: pulse.startY,
        transform: launched
          ? `translate(${dx}px, ${dy}px) scale(0.28) rotate(14deg)`
          : 'translate(-50%, -50%) scale(1.08) rotate(0deg)',
        opacity: launched ? 0.15 : 1,
      }}
    />
  );
}

export function FlyToCartLayer({ pulses, onFinishPulse }: FlyToCartLayerProps) {
  if (pulses.length === 0) return null;

  return (
    <>
      {pulses.map((p) => (
        <FlyingPacket key={p.id} pulse={p} onDone={onFinishPulse} />
      ))}
    </>
  );
}
