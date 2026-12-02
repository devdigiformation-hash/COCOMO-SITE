import { useEffect, useRef } from 'react';
import { CocomoScene, type SceneScrollState } from '../three/CocomoScene';

export interface CocomoCanvasProps {
  activeIndex: number;
  reducedMotion: boolean;
  scrollStateRef: React.MutableRefObject<SceneScrollState>;
  onSceneReady: (scene: CocomoScene) => void;
  onWebGLFailed: () => void;
  onDockStateChange: (docked: boolean) => void;
}

export function CocomoCanvas({
  activeIndex,
  reducedMotion,
  scrollStateRef,
  onSceneReady,
  onWebGLFailed,
  onDockStateChange,
}: CocomoCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CocomoScene | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let instance: CocomoScene;
    try {
      instance = new CocomoScene(
        el,
        {
          onReady: () => onSceneReady(instance),
          onWebGLError: () => onWebGLFailed(),
          onDockStateChange,
        },
        reducedMotion
      );
    } catch {
      onWebGLFailed();
      return;
    }

    sceneRef.current = instance;
    instance.setActiveIndex(activeIndex);
    onSceneReady(instance);

    const handleResize = () => {
      instance.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    let syncRaf = 0;
    const syncState = () => {
      instance.setScrollState(scrollStateRef.current);
      syncRaf = requestAnimationFrame(syncState);
    };
    syncRaf = requestAnimationFrame(syncState);

    return () => {
      cancelAnimationFrame(syncRaf);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      instance.dispose();
      sceneRef.current = null;
    };
    // Run once on mount; prop updates sync via dedicated effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setActiveIndex(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-20"
      style={{
        // Gently clip only the very top 60px under the sticky header once scrolled below hero
        WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.92) 0px, rgba(0,0,0,1) 64px)',
        maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.92) 0px, rgba(0,0,0,1) 64px)',
      }}
      aria-hidden="true"
    />
  );
}
