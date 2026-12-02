import { useCallback, useEffect, useRef, useState } from 'react';
import { COCOMO_VARIANTS, type CocomoVariant } from './data/cocomoCatalog';
import { CocomoScene } from './three/CocomoScene';
import { CocomoCanvas } from './components/CocomoCanvas';
import { useScrollChoreography } from './hooks/useScrollChoreography';
import { IntroCurtain } from './components/IntroCurtain';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PinnedStorySection } from './components/PinnedStorySection';
import { ParticlePassageSection } from './components/ParticlePassageSection';
import { ShopSection } from './components/ShopSection';
import { BundleBuilderSection } from './components/BundleBuilderSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { DemoCartDrawer, type CartItem } from './components/DemoCartDrawer';
import { FlyToCartLayer, type FlightPulse } from './components/FlyToCartLayer';
import { Footer } from './components/Footer';

export function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [introVisible, setIntroVisible] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [sceneInstance, setSceneInstance] = useState<CocomoScene | null>(null);
  const [inspectVariant, setInspectVariant] = useState<CocomoVariant | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [bundleSlots, setBundleSlots] = useState<CocomoVariant[]>([]);
  const [flightPulses, setFlightPulses] = useState<FlightPulse[]>([]);
  const [dockedFromScene, setDockedFromScene] = useState(false);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const heroRef = useRef<HTMLElement | null>(null);
  const storyRef = useRef<HTMLElement | null>(null);
  const passageRef = useRef<HTMLElement | null>(null);
  const shopRef = useRef<HTMLElement | null>(null);
  const selectedCardSlotRef = useRef<HTMLElement | null>(null);
  const cardHoverTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const cartButtonRef = useRef<HTMLButtonElement | null>(null);

  const { scrollStateRef, uiState } = useScrollChoreography(
    { heroRef, storyRef, passageRef, shopRef },
    selectedCardSlotRef,
    cardHoverTiltRef
  );

  const activeVariant = COCOMO_VARIANTS[activeIndex] ?? COCOMO_VARIANTS[0];

  const handleSceneReady = useCallback((scene: CocomoScene) => {
    setSceneInstance(scene);
  }, []);

  const handleWebGLFailed = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const launchFlyAnimation = useCallback(
    (image: string, sourceEl: HTMLElement | null) => {
      if (reducedMotion || !sourceEl || !cartButtonRef.current) return;
      const sRect = sourceEl.getBoundingClientRect();
      const cRect = cartButtonRef.current.getBoundingClientRect();
      setFlightPulses((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          image,
          startX: sRect.left + sRect.width / 2,
          startY: sRect.top + sRect.height / 2,
          endX: cRect.left + cRect.width / 2,
          endY: cRect.top + cRect.height / 2,
        },
      ]);
    },
    [reducedMotion]
  );

  const handleFinishPulse = useCallback((id: number) => {
    setFlightPulses((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleAddSingleToCart = useCallback(
    (variant: CocomoVariant, sourceEl: HTMLElement | null) => {
      launchFlyAnimation(variant.frontImage, sourceEl);
      setCartItems((prev) => {
        const key = `single:${variant.id}`;
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          {
            key,
            kind: 'single',
            title: `Cocomo ${variant.name}`,
            variants: [variant],
            quantity: 1,
          },
        ];
      });
    },
    [launchFlyAnimation]
  );

  const handleAddBundleSlot = useCallback((variant: CocomoVariant) => {
    setBundleSlots((prev) => (prev.length >= 3 ? prev : [...prev, variant]));
  }, []);

  const handleRemoveBundleSlot = useCallback((idx: number) => {
    setBundleSlots((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleClearBundle = useCallback(() => {
    setBundleSlots([]);
  }, []);

  const handleCommitBundleToCart = useCallback(
    (slots: CocomoVariant[], sourceEl: HTMLElement | null) => {
      if (slots.length !== 3) return;
      launchFlyAnimation(slots[0].frontImage, sourceEl);
      const ids = slots.map((s) => s.id).sort().join('+');
      const key = `bundle:${ids}`;
      setCartItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          {
            key,
            kind: 'bundle',
            title: 'Custom Cocomo 3-Pack',
            variants: [...slots],
            quantity: 1,
          },
        ];
      });
      setBundleSlots([]);
    },
    [launchFlyAnimation]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="relative min-h-screen w-full">
      {introVisible && !reducedMotion && (
        <IntroCurtain reducedMotion={reducedMotion} onComplete={() => setIntroVisible(false)} />
      )}

      {!webglFailed && (
        <CocomoCanvas
          activeIndex={activeIndex}
          reducedMotion={reducedMotion}
          scrollStateRef={scrollStateRef}
          onSceneReady={handleSceneReady}
          onWebGLFailed={handleWebGLFailed}
          onDockStateChange={setDockedFromScene}
        />
      )}

      <Navbar
        activeVariant={activeVariant}
        inHero={uiState.inHero}
        cartCount={cartCount}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
        onOpenCart={() => setCartOpen(true)}
        cartButtonRef={cartButtonRef}
      />

      <main>
        <HeroSection
          sectionRef={heroRef}
          activeIndex={activeIndex}
          activeVariant={activeVariant}
          autoplay={autoplay}
          introVisible={introVisible}
          reducedMotion={reducedMotion}
          webglFailed={webglFailed}
          sceneInstance={sceneInstance}
          onSelectIndex={setActiveIndex}
          onToggleAutoplay={() => setAutoplay((a) => !a)}
          onInspectVariant={setInspectVariant}
        />

        <PinnedStorySection
          sectionRef={storyRef}
          activeVariant={activeVariant}
          storyBeatIndex={uiState.storyBeatIndex}
          storyProgress={uiState.storyProgress}
          webglFailed={webglFailed}
        />

        <ParticlePassageSection
          sectionRef={passageRef}
          activeVariant={activeVariant}
          passageProgress={uiState.passageProgress}
          webglFailed={webglFailed}
        />

        <ShopSection
          sectionRef={shopRef}
          activeIndex={activeIndex}
          webglFailed={webglFailed}
          isDocked={dockedFromScene || uiState.isDocked}
          selectedCardSlotRef={selectedCardSlotRef}
          cardHoverTiltRef={cardHoverTiltRef}
          onSelectVariant={setActiveIndex}
          onAddToCart={handleAddSingleToCart}
          onInspectVariant={setInspectVariant}
        />

        <BundleBuilderSection
          bundleSlots={bundleSlots}
          onAddSlot={handleAddBundleSlot}
          onRemoveSlot={handleRemoveBundleSlot}
          onClearBundle={handleClearBundle}
          onCommitBundleToCart={handleCommitBundleToCart}
        />
      </main>

      <Footer />

      <ProductDetailModal
        variant={inspectVariant}
        onClose={() => setInspectVariant(null)}
        onAddToCart={handleAddSingleToCart}
      />

      <DemoCartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />

      <FlyToCartLayer pulses={flightPulses} onFinishPulse={handleFinishPulse} />
    </div>
  );
}

export default App;
