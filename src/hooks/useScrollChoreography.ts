import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SceneScrollState, LandingRect } from '../three/CocomoScene';

gsap.registerPlugin(ScrollTrigger);

export interface ChoreographyRefs {
  heroRef: React.RefObject<HTMLElement | null>;
  storyRef: React.RefObject<HTMLElement | null>;
  passageRef: React.RefObject<HTMLElement | null>;
  shopRef: React.RefObject<HTMLElement | null>;
}

export interface ScrollUIState {
  inHero: boolean;
  storyBeatIndex: number;
  storyProgress: number;
  passageProgress: number;
  landingProgress: number;
  isDocked: boolean;
}

export function useScrollChoreography(
  refs: ChoreographyRefs,
  selectedCardSlotRef: React.MutableRefObject<HTMLElement | null>,
  cardHoverTiltRef: React.MutableRefObject<{ x: number; y: number }>
) {
  const scrollStateRef = useRef<SceneScrollState>({
    heroExitProgress: 0,
    storyProgress: 0,
    passageProgress: 0,
    landingProgress: 0,
    landingRect: null,
    cardHoverTilt: { x: 0, y: 0 },
  });

  const [uiState, setUiState] = useState<ScrollUIState>({
    inHero: true,
    storyBeatIndex: 0,
    storyProgress: 0,
    passageProgress: 0,
    landingProgress: 0,
    isDocked: false,
  });

  useEffect(() => {
    const heroEl = refs.heroRef.current;
    const storyEl = refs.storyRef.current;
    const passageEl = refs.passageRef.current;
    const shopEl = refs.shopRef.current;

    if (!heroEl || !storyEl || !passageEl || !shopEl) return;

    const progressBag = {
      heroExit: 0,
      story: 0,
      passage: 0,
      landing: 0,
    };

    const triggers: ScrollTrigger[] = [
      ScrollTrigger.create({
        trigger: heroEl,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          progressBag.heroExit = self.progress;
        },
      }),
      ScrollTrigger.create({
        trigger: storyEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          progressBag.story = self.progress;
        },
      }),
      ScrollTrigger.create({
        trigger: passageEl,
        start: 'top bottom',
        end: 'bottom 55%',
        scrub: true,
        onUpdate: (self) => {
          progressBag.passage = self.progress;
        },
      }),
      ScrollTrigger.create({
        trigger: shopEl,
        start: 'top 55%',
        end: 'top 18%',
        scrub: true,
        onUpdate: (self) => {
          progressBag.landing = self.progress;
        },
      }),
    ];

    let lastBeat = -1;
    let lastInHero = true;
    let lastUiTick = 0;
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      let landingRect: LandingRect | null = null;
      const slot = selectedCardSlotRef.current;
      if (slot) {
        const r = slot.getBoundingClientRect();
        const visible = r.bottom > -40 && r.top < window.innerHeight + 40;
        landingRect = {
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          visible,
        };
      }

      scrollStateRef.current = {
        heroExitProgress: progressBag.heroExit,
        storyProgress: progressBag.story,
        passageProgress: progressBag.passage,
        landingProgress: progressBag.landing,
        landingRect,
        cardHoverTilt: cardHoverTiltRef.current,
      };

      const beat = Math.min(3, Math.max(0, Math.floor(progressBag.story * 4)));
      const inHeroNow = progressBag.heroExit < 0.25;

      if (
        beat !== lastBeat ||
        inHeroNow !== lastInHero ||
        now - lastUiTick > 48
      ) {
        lastBeat = beat;
        lastInHero = inHeroNow;
        lastUiTick = now;
        setUiState((prev) => {
          if (
            prev.inHero === inHeroNow &&
            prev.storyBeatIndex === beat &&
            Math.abs(prev.storyProgress - progressBag.story) < 0.015 &&
            Math.abs(prev.passageProgress - progressBag.passage) < 0.015 &&
            Math.abs(prev.landingProgress - progressBag.landing) < 0.015
          ) {
            return prev;
          }
          return {
            inHero: inHeroNow,
            storyBeatIndex: beat,
            storyProgress: progressBag.story,
            passageProgress: progressBag.passage,
            landingProgress: progressBag.landing,
            isDocked: progressBag.landing >= 0.92,
          };
        });
      }
    };

    rafId = requestAnimationFrame(tick);
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      triggers.forEach((t) => t.kill());
    };
  }, [refs.heroRef, refs.storyRef, refs.passageRef, refs.shopRef, selectedCardSlotRef, cardHoverTiltRef]);

  return { scrollStateRef, uiState };
}
