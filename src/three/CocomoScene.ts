import * as THREE from 'three';
import { COCOMO_VARIANTS, PARTICLE_TEXTURES, type CocomoVariant } from '../data/cocomoCatalog';
import { createNeutralFoilBackTexture, createPillowPouchGeometries } from './pillowPouchGeometry';

const BASE_PACK_HEIGHT = 2.45;
const CAMERA_FOV = 38;

export interface LandingRect {
  left: number;
  top: number;
  width: number;
  height: number;
  visible: boolean;
}

export interface SceneScrollState {
  heroExitProgress: number; // 0 in hero -> 1 entering story
  storyProgress: number; // 0..1 across 4 story beats
  passageProgress: number; // 0..1 across particle passage
  landingProgress: number; // 0..1 landing onto shop card
  landingRect: LandingRect | null;
  cardHoverTilt: { x: number; y: number };
}

interface PacketRig {
  variant: CocomoVariant;
  group: THREE.Group;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  frontMat: THREE.MeshStandardMaterial;
  backMat: THREE.MeshStandardMaterial;
}

interface BurstParticle {
  sprite: THREE.Sprite;
  dir: THREE.Vector3;
  maxDist: number;
  baseScale: number;
  spinSpeed: number;
  phase: number;
  tintByVariant: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
}

function shortestCircularOffset(diff: number, total: number): number {
  let d = ((diff % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

export interface CocomoSceneCallbacks {
  onReady?: () => void;
  onWebGLError?: (reason: string) => void;
  onDockStateChange?: (docked: boolean) => void;
}

export class CocomoScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private packets: PacketRig[] = [];
  private particleGroup: THREE.Group;
  private particles: BurstParticle[] = [];
  private raycaster = new THREE.Raycaster();
  private ambientLight: THREE.AmbientLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.PointLight;
  private fillLight: THREE.DirectionalLight;

  private texturesToDispose: THREE.Texture[] = [];
  private geometriesToDispose: THREE.BufferGeometry[] = [];
  private materialsToDispose: THREE.Material[] = [];

  private width = 1280;
  private height = 720;
  private camZ = 8.2;

  private activeIndex = 0;
  private smoothCarouselIndex = 0;
  private dragOffset = 0;
  private dragVelocity = 0;
  private isDragging = false;
  private pointerNdc = new THREE.Vector2(0, 0);
  private smoothPointer = new THREE.Vector2(0, 0);

  private scrollState: SceneScrollState = {
    heroExitProgress: 0,
    storyProgress: 0,
    passageProgress: 0,
    landingProgress: 0,
    landingRect: null,
    cardHoverTilt: { x: 0, y: 0 },
  };

  private reducedMotion = false;
  private rafId: number | null = null;
  private clockStart = performance.now();
  private lastTime = performance.now();
  private disposed = false;
  private isTabHidden = false;
  private lastDocked = false;
  private callbacks: CocomoSceneCallbacks;

  constructor(container: HTMLElement, callbacks: CocomoSceneCallbacks = {}, reducedMotion = false) {
    this.container = container;
    this.callbacks = callbacks;
    this.reducedMotion = reducedMotion;

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      throw new Error(`WebGL initialization failed: ${err instanceof Error ? err.message : String(err)}`);
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.setClearColor(0x000000, 0);

    const canvas = this.renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');

    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(CAMERA_FOV, 16 / 9, 0.1, 60);

    // Three-point studio lighting tailored for glossy snack foil
    this.ambientLight = new THREE.AmbientLight(0xfff7ee, 1.45);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfffaf2, 1.55);
    this.keyLight.position.set(4.5, 5.5, 7.5);
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xffeed9, 0.75);
    this.fillLight.position.set(-5.0, -2.5, 4.5);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.PointLight(0xf7c927, 1.6, 18);
    this.rimLight.position.set(0, 2.2, -3.5);
    this.scene.add(this.rimLight);

    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);

    this.resize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.buildPacketsAndParticles();

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.startLoop();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.stopLoop();
    this.callbacks.onWebGLError?.('WebGL context lost');
  };

  private handleContextRestored = (): void => {
    if (!this.disposed) {
      this.startLoop();
    }
  };

  private handleVisibilityChange = (): void => {
    this.isTabHidden = document.hidden;
    if (this.isTabHidden) {
      this.stopLoop();
    } else if (!this.disposed) {
      this.lastTime = performance.now();
      this.startLoop();
    }
  };

  private buildPacketsAndParticles(): void {
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    let loadedCount = 0;
    const totalToLoad =
      COCOMO_VARIANTS.length +
      COCOMO_VARIANTS.filter((v) => v.hasAuthenticBack && v.backImage).length +
      PARTICLE_TEXTURES.length;

    const markLoaded = () => {
      loadedCount += 1;
      if (loadedCount >= totalToLoad) {
        this.callbacks.onReady?.();
      }
    };

    for (let i = 0; i < COCOMO_VARIANTS.length; i++) {
      const variant = COCOMO_VARIANTS[i];
      const isStandUp = variant.id === 'triple-chocolate';
      const { front, back } = createPillowPouchGeometries(
        variant.aspectRatio,
        BASE_PACK_HEIGHT,
        isStandUp
      );
      this.geometriesToDispose.push(front, back);

      const frontMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.34,
        metalness: 0.08,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.FrontSide,
      });

      const backMat = new THREE.MeshStandardMaterial({
        color: variant.hasAuthenticBack ? 0xffffff : 0xf4f0eb,
        roughness: variant.hasAuthenticBack ? 0.36 : 0.42,
        metalness: variant.hasAuthenticBack ? 0.08 : 0.28,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.FrontSide,
      });

      this.materialsToDispose.push(frontMat, backMat);

      loader.load(
        variant.frontImage,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          tex.needsUpdate = true;
          this.texturesToDispose.push(tex);
          frontMat.map = tex;
          frontMat.needsUpdate = true;

          // If front-only variant, synthesize exact silhouette foil back without inventing text
          if (!variant.hasAuthenticBack && tex.image instanceof HTMLImageElement) {
            const foilTex = createNeutralFoilBackTexture(tex.image, variant.foilColor);
            foilTex.anisotropy = maxAniso;
            this.texturesToDispose.push(foilTex);
            backMat.map = foilTex;
            backMat.needsUpdate = true;
          }
          markLoaded();
        },
        undefined,
        () => markLoaded()
      );

      if (variant.hasAuthenticBack && variant.backImage) {
        loader.load(
          variant.backImage,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            tex.needsUpdate = true;
            this.texturesToDispose.push(tex);
            backMat.map = tex;
            backMat.needsUpdate = true;
            markLoaded();
          },
          undefined,
          () => markLoaded()
        );
      }

      const frontMesh = new THREE.Mesh(front, frontMat);
      const backMesh = new THREE.Mesh(back, backMat);
      frontMesh.userData.variantIndex = i;
      backMesh.userData.variantIndex = i;

      const group = new THREE.Group();
      group.add(frontMesh, backMesh);
      this.scene.add(group);

      this.packets.push({
        variant,
        group,
        frontMesh,
        backMesh,
        frontMat,
        backMat,
      });
    }

    // Load real Bisconni biscuits & chocolate droplet textures for Section 3 one-time burst
    const spriteTextures: (THREE.Texture | null)[] = new Array(PARTICLE_TEXTURES.length).fill(null);
    PARTICLE_TEXTURES.forEach((item, idx) => {
      loader.load(
        item.src,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          this.texturesToDispose.push(tex);
          spriteTextures[idx] = tex;
          this.rebuildBurstParticles(spriteTextures);
          markLoaded();
        },
        undefined,
        () => markLoaded()
      );
    });
  }

  private rebuildBurstParticles(textures: (THREE.Texture | null)[]): void {
    if (this.particles.length > 0) {
      // Update maps on existing sprites
      this.particles.forEach((p, idx) => {
        const tex = textures[idx % textures.length];
        if (tex && p.sprite.material.map !== tex) {
          p.sprite.material.map = tex;
          p.sprite.material.needsUpdate = true;
        }
      });
      return;
    }

    const total = 34;
    for (let i = 0; i < total; i++) {
      // Golden-angle spiral distribution for clean outward radial spread without overlap
      const golden = i * 2.3999632;
      const radialBias = 0.62 + ((i * 7) % 11) / 14;
      const zBias = (((i * 13) % 10) - 5) * 0.22;
      const dir = new THREE.Vector3(Math.cos(golden), Math.sin(golden) * 0.84, zBias).normalize();

      const itemMeta = PARTICLE_TEXTURES[i % PARTICLE_TEXTURES.length];
      const tex = textures[i % textures.length];
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      this.materialsToDispose.push(mat);

      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.particleGroup.add(sprite);

      this.particles.push({
        sprite,
        dir,
        maxDist: (3.2 + radialBias * 2.6) * (this.width < 768 ? 0.68 : 1.0),
        baseScale: itemMeta.kind === 'biscuit' ? 0.56 + (i % 4) * 0.1 : 0.34 + (i % 3) * 0.08,
        spinSpeed: ((i % 2 === 0 ? 1 : -1) * (1.2 + (i % 5) * 0.4)),
        phase: (i * 0.37) % (Math.PI * 2),
        tintByVariant: itemMeta.kind === 'chocolate' && i % 3 === 0,
      });
    }
  }

  public setReducedMotion(value: boolean): void {
    this.reducedMotion = value;
  }

  public setActiveIndex(index: number): void {
    const len = COCOMO_VARIANTS.length;
    this.activeIndex = ((index % len) + len) % len;
    const active = COCOMO_VARIANTS[this.activeIndex];
    this.rimLight.color.set(active.glowColor);
  }

  public setPointerNdc(x: number, y: number): void {
    this.pointerNdc.set(x, y);
  }

  public startDrag(): void {
    this.isDragging = true;
    this.dragVelocity = 0;
  }

  public dragByPixels(deltaX: number): void {
    const sensitivity = this.width < 640 ? 0.0046 : 0.0032;
    const step = -deltaX * sensitivity;
    this.dragOffset += step;
    this.dragVelocity = step;
  }

  public endDrag(): number | null {
    if (!this.isDragging) return null;
    this.isDragging = false;
    const len = COCOMO_VARIANTS.length;
    const projected = this.smoothCarouselIndex + this.dragOffset + this.dragVelocity * 3.5;
    const nearest = Math.round(projected);
    const wrapped = ((nearest % len) + len) % len;
    this.dragOffset = 0;
    this.dragVelocity = 0;
    return wrapped;
  }

  public pickVariantAtClientPoint(clientX: number, clientY: number): number | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const targets = this.packets.flatMap((p) => (p.group.visible ? [p.frontMesh, p.backMesh] : []));
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.variantIndex;
      if (typeof idx === 'number') return idx;
    }
    return null;
  }

  public setScrollState(next: SceneScrollState): void {
    this.scrollState = next;
  }

  public resize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    const aspect = this.width / this.height;
    const isMobile = this.width < 768;
    const isShortLandscape = this.height < 520 && this.width > this.height;

    this.camZ = isShortLandscape ? 10.6 : aspect < 0.72 ? 10.8 : aspect < 1.1 ? 9.2 : 8.2;
    this.camera.aspect = aspect;
    this.camera.position.set(0, 0, this.camZ);
    this.camera.updateProjectionMatrix();

    const maxDpr = isMobile ? 1.75 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(this.width, this.height, false);
  }

  private getWorldMetrics(): { worldHeight: number; worldWidth: number } {
    const vFovRad = THREE.MathUtils.degToRad(CAMERA_FOV);
    const worldHeight = 2 * this.camZ * Math.tan(vFovRad / 2);
    const worldWidth = worldHeight * (this.width / this.height);
    return { worldHeight, worldWidth };
  }

  private startLoop(): void {
    if (this.rafId !== null || this.disposed) return;
    const tick = (now: number) => {
      if (this.disposed || this.isTabHidden) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update((now - this.clockStart) / 1000, dt);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private update(elapsed: number, dt: number): void {
    const len = COCOMO_VARIANTS.length;
    const {
      heroExitProgress,
      storyProgress,
      passageProgress,
      landingProgress,
      landingRect,
      cardHoverTilt,
    } = this.scrollState;

    // Smooth circular carousel index toward activeIndex
    const targetDiff = shortestCircularOffset(this.activeIndex - this.smoothCarouselIndex, len);
    const springSpeed = this.reducedMotion ? 18 : 8.5;
    this.smoothCarouselIndex += targetDiff * Math.min(1, dt * springSpeed);
    const visualIndex = this.smoothCarouselIndex + (this.isDragging ? this.dragOffset : 0);

    // Smooth pointer parallax
    this.smoothPointer.x = lerp(this.smoothPointer.x, this.pointerNdc.x, Math.min(1, dt * 6));
    this.smoothPointer.y = lerp(this.smoothPointer.y, this.pointerNdc.y, Math.min(1, dt * 6));

    const { worldWidth, worldHeight } = this.getWorldMetrics();
    const isPortrait = this.width < 820;
    const isSmallMobile = this.width < 430;
    const isShortLandscape = this.height < 520 && this.width > this.height;

    // Responsive sizing
    const heroScale = isShortLandscape
      ? 0.72
      : isSmallMobile
        ? 0.88
        : isPortrait
          ? 1.02
          : 1.18;
    const arcRadius = isShortLandscape
      ? 2.75
      : isSmallMobile
        ? 2.05
        : isPortrait
          ? 2.6
          : Math.min(3.55, worldWidth * 0.34);
    const heroYOffset = isShortLandscape
      ? 0.04
      : isSmallMobile
        ? -0.22
        : isPortrait
          ? -0.05
          : -0.02;

    // Pause-render optimization when firmly docked and card scrolled off-screen
    const cardIsCompletelyAbove =
      landingProgress >= 0.99 &&
      landingRect !== null &&
      landingRect.top + landingRect.height < -60;

    if (cardIsCompletelyAbove) {
      this.packets.forEach((p) => {
        p.group.visible = false;
      });
      this.particleGroup.visible = false;
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // Compute exact world position for selected card slot
    let targetCardX = 0;
    let targetCardY = 0;
    let targetCardScale = 0.82;
    if (landingRect && landingRect.height > 10) {
      const cx = landingRect.left + landingRect.width / 2;
      const cy = landingRect.top + landingRect.height / 2;
      targetCardX = (cx / this.width - 0.5) * worldWidth;
      targetCardY = (0.5 - cy / this.height) * worldHeight;
      targetCardScale =
        ((landingRect.height / this.height) * worldHeight) / BASE_PACK_HEIGHT * 0.9;
    }

    const dockedNow = landingProgress >= 0.92 && landingRect !== null && landingRect.visible;
    if (dockedNow !== this.lastDocked) {
      this.lastDocked = dockedNow;
      this.callbacks.onDockStateChange?.(dockedNow);
    }

    // Update each packet in the scene
    for (let i = 0; i < this.packets.length; i++) {
      const rig = this.packets[i];
      const isTraveller = i === this.activeIndex;
      const offset = shortestCircularOffset(i - visualIndex, len);

      if (!isTraveller) {
        // Non-selected carousel neighbors sweep out cleanly as user leaves hero
        if (heroExitProgress >= 0.65) {
          rig.group.visible = false;
          continue;
        }
        rig.group.visible = true;
        const exitEase = easeInOutCubic(heroExitProgress / 0.65);
        const angle = offset * 0.58;
        const baseX = Math.sin(angle) * arcRadius;
        const baseZ = -Math.abs(offset) * 1.38 - (1 - Math.cos(angle)) * 1.15;
        const floatY = this.reducedMotion ? 0 : Math.sin(elapsed * 1.45 + i * 1.1) * 0.05;
        const sideScale = Math.max(0.54, 0.78 - Math.abs(offset) * 0.11) * (isSmallMobile ? 0.85 : 1);

        rig.group.position.set(
          baseX + Math.sign(offset || 1) * exitEase * 2.4,
          heroYOffset + floatY - Math.abs(offset) * 0.06 - exitEase * 0.4,
          baseZ - exitEase * 5.2
        );
        rig.group.rotation.set(0.04, -offset * 0.34, 0);
        rig.group.scale.setScalar(Math.max(0.001, sideScale * (1 - exitEase)));
        continue;
      }

      // === SELECTED TRAVELLER PACKET ===
      rig.group.visible = true;

      // 1. Hero state
      const heroFloatY = this.reducedMotion ? 0 : Math.sin(elapsed * 1.65) * 0.055;
      const hPos = new THREE.Vector3(
        Math.sin(offset * 0.58) * arcRadius,
        heroYOffset + heroFloatY,
        -Math.abs(offset) * 1.38
      );
      const hRot = new THREE.Euler(
        this.reducedMotion ? 0.02 : -this.smoothPointer.y * 0.09 + 0.03,
        -offset * 0.34 + (this.reducedMotion ? 0 : this.smoothPointer.x * 0.15),
        0
      );
      const hScale = heroScale;

      // 2. Story state (pinned 4-beat trajectory with crisp inter-step flips)
      const storyXDesktop = Math.min(2.15, worldWidth * 0.23);
      const storyX = isPortrait ? 0 : storyXDesktop;
      const storyY = isShortLandscape ? 0.06 : isPortrait ? 1.24 : 0.06;
      const storyScale = isShortLandscape ? 0.72 : isSmallMobile ? 0.72 : isPortrait ? 0.82 : 1.16;

      let sX = storyX;
      let sY = storyY + (this.reducedMotion ? 0 : Math.sin(elapsed * 1.5) * 0.035);
      let sZ = 0.25;
      let sRotY = -0.26;
      let sRotX = 0.06;
      let sRotZ = -0.04;

      if (rig.variant.hasAuthenticBack) {
        // SKUs with real photographed backs (Triple Chocolate, Nutty Choc):
        // Hold front on Step 01, flip smoothly onto authentic back during Step 02,
        // flip cleanly back to FRONT before Step 03 begins!
        if (storyProgress < 0.18) {
          const t = easeInOutCubic(storyProgress / 0.18);
          sRotY = lerp(-0.16, -0.3, t);
          sRotX = lerp(0.04, 0.07, t);
        } else if (storyProgress < 0.30) {
          // Transition 1 -> 2: smooth 180deg flip to real back
          const t = easeInOutCubic((storyProgress - 0.18) / 0.12);
          sRotY = lerp(-0.3, Math.PI - 0.14, t);
          sRotX = lerp(0.07, 0.03, t);
          sRotZ = lerp(-0.04, 0.03, t);
          sZ = lerp(0.25, 0.42, Math.sin(t * Math.PI));
        } else if (storyProgress < 0.44) {
          // Hold Step 02 cleanly on authentic back label
          const t = easeInOutCubic((storyProgress - 0.30) / 0.14);
          sRotY = lerp(Math.PI - 0.14, Math.PI + 0.14, t);
          sRotX = 0.03;
          sRotZ = lerp(0.03, -0.02, t);
        } else if (storyProgress < 0.55) {
          // Transition 2 -> 3: smooth 180deg flip back to FRONT
          const t = easeInOutCubic((storyProgress - 0.44) / 0.11);
          sRotY = lerp(Math.PI + 0.14, Math.PI * 2 - 0.24, t);
          sRotX = lerp(0.03, 0.07, t);
          sRotZ = lerp(-0.02, -0.04, t);
          sZ = lerp(0.25, 0.42, Math.sin(t * Math.PI));
        } else if (storyProgress < 0.76) {
          // Hold Step 03 cleanly on FRONT artwork
          const t = easeInOutCubic((storyProgress - 0.55) / 0.21);
          sRotY = lerp(Math.PI * 2 - 0.24, Math.PI * 2 + 0.22, t);
          sRotX = lerp(0.07, 0.05, t);
          sRotZ = lerp(-0.04, 0.03, t);
        } else {
          // Step 04: glide to center ready for particle burst
          const t = easeInOutCubic((storyProgress - 0.76) / 0.24);
          sX = lerp(storyX, 0, t);
          sY = lerp(storyY, 0, t);
          sZ = lerp(0.25, 0.1, t);
          sRotY = lerp(Math.PI * 2 + 0.22, Math.PI * 2 + 0.14, t);
          sRotX = lerp(0.05, 0.04, t);
          sRotZ = lerp(0.03, 0, t);
        }
      } else {
        // Front-only official variants (Double Chocolate, Milk, Strawberry, Orange):
        // Smooth continuous 360deg showcase spin across Step 02 so neutral foil only sweeps in motion
        // and never parks blank-side-out during Step 02 or Step 03!
        if (storyProgress < 0.20) {
          const t = easeInOutCubic(storyProgress / 0.20);
          sRotY = lerp(-0.16, -0.34, t);
          sRotX = lerp(0.04, 0.07, t);
        } else if (storyProgress < 0.48) {
          const t = easeInOutCubic((storyProgress - 0.20) / 0.28);
          sRotY = lerp(-0.34, Math.PI * 2 - 0.26, t);
          sRotX = lerp(0.07, 0.05, t);
          sRotZ = Math.sin(t * Math.PI * 2) * 0.05;
          sZ = lerp(0.25, 0.42, Math.sin(t * Math.PI));
        } else if (storyProgress < 0.76) {
          // Step 03: crisp front 3/4 showcase angle
          const t = easeInOutCubic((storyProgress - 0.48) / 0.28);
          sRotY = lerp(Math.PI * 2 - 0.26, Math.PI * 2 + 0.24, t);
          sRotX = lerp(0.05, 0.07, t);
          sRotZ = lerp(-0.03, 0.03, t);
        } else {
          // Step 04: glide to center ready for particle burst
          const t = easeInOutCubic((storyProgress - 0.76) / 0.24);
          sX = lerp(storyX, 0, t);
          sY = lerp(storyY, 0, t);
          sZ = lerp(0.25, 0.1, t);
          sRotY = lerp(Math.PI * 2 + 0.24, Math.PI * 2 + 0.14, t);
          sRotX = lerp(0.07, 0.04, t);
          sRotZ = lerp(0.03, 0, t);
        }
      }

      // 3. Passage state (one-time spin through biscuit/chocolate particle burst)
      const pEase = easeInOutCubic(passageProgress);
      const pRotY = this.reducedMotion
        ? Math.PI * 2
        : lerp(Math.PI * 2 + 0.14, Math.PI * 4, pEase);
      const pScale = lerp(storyScale, isPortrait ? 0.90 : 1.02, pEase);
      const pY = -0.18 + Math.sin(pEase * Math.PI) * 0.08;

      // 4. Blend Hero -> Story -> Passage -> Shop Card Landing deterministically
      let outX = hPos.x;
      let outY = hPos.y;
      let outZ = hPos.z;
      let outRotX = hRot.x;
      let outRotY = hRot.y;
      let outRotZ = hRot.z;
      let outScale = hScale;

      if (heroExitProgress > 0 && passageProgress === 0 && landingProgress === 0) {
        const t = easeInOutCubic(heroExitProgress);
        outX = lerp(hPos.x, sX, t);
        outY = lerp(hPos.y, sY, t);
        outZ = lerp(hPos.z, sZ, t);
        outRotX = lerp(hRot.x, sRotX, t);
        outRotY = lerp(hRot.y, sRotY, t);
        outRotZ = lerp(hRot.z, sRotZ, t);
        outScale = lerp(hScale, storyScale, t);
      }

      if (passageProgress > 0 && landingProgress === 0) {
        const t = easeInOutCubic(Math.min(1, passageProgress * 2.2));
        outX = lerp(sX, 0, t);
        outY = lerp(sY, pY, t);
        outZ = lerp(sZ, 0.1, t);
        outRotX = lerp(sRotX, 0.04 * (1 - pEase), t);
        outRotY = lerp(sRotY, pRotY, t);
        outRotZ = lerp(sRotZ, 0, t);
        outScale = lerp(storyScale, pScale, t);
      }

      if (landingProgress > 0) {
        const lEase = easeInOutCubic(landingProgress);
        const startRotY = this.reducedMotion ? 0 : Math.PI * 4;
        const hoverX = dockedNow && !this.reducedMotion ? cardHoverTilt.x * 0.22 : 0;
        const hoverY = dockedNow && !this.reducedMotion ? cardHoverTilt.y * 0.26 : 0;

        outX = lerp(0, targetCardX, lEase);
        outY = lerp(pY, targetCardY, lEase);
        outZ = lerp(0.1, 0, lEase);
        outRotX = lerp(0.02, hoverX, lEase);
        outRotY = lerp(startRotY, Math.PI * 4 + hoverY, lEase);
        outRotZ = 0;
        outScale = lerp(isPortrait ? 0.90 : 1.02, targetCardScale, lEase);
      }

      rig.group.position.set(outX, outY, outZ);
      rig.group.rotation.set(outRotX, outRotY, outRotZ);
      rig.group.scale.setScalar(outScale);
    }

    // Update one-time radial biscuit & chocolate particle passage (purely scroll-driven)
    const particleActive = passageProgress > 0.02 && passageProgress < 0.99 && landingProgress < 0.65;
    this.particleGroup.visible = particleActive;
    if (particleActive) {
      const burstT = smoothstep(0.06, 0.92, passageProgress);
      const radialEnv = easeOutQuart(burstT);
      const alphaEnv = Math.sin(Math.PI * burstT) * (1 - smoothstep(0.15, 0.65, landingProgress));
      const activeVariant = COCOMO_VARIANTS[this.activeIndex];

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.sprite.visible = alphaEnv > 0.02;
        if (!p.sprite.visible) continue;

        const dist = p.maxDist * radialEnv * (this.width < 768 ? 0.72 : 1.0);
        p.sprite.position.set(p.dir.x * dist, p.dir.y * dist, p.dir.z * dist * 0.65);

        const s = p.baseScale * (0.28 + Math.sin(Math.PI * burstT) * 0.92);
        p.sprite.scale.set(s, s, 1);
        p.sprite.material.opacity = clamp01(alphaEnv * 1.15);
        p.sprite.material.rotation = this.reducedMotion ? p.phase : p.phase + burstT * p.spinSpeed * 2.2;
        if (p.tintByVariant) {
          p.sprite.material.color.set(activeVariant.accentColor).lerp(new THREE.Color('#4B200F'), 0.45);
        } else {
          p.sprite.material.color.set('#ffffff');
        }
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.texturesToDispose.forEach((t) => t.dispose());
    this.geometriesToDispose.forEach((g) => g.dispose());
    this.materialsToDispose.forEach((m) => m.dispose());
    this.renderer.dispose();

    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
