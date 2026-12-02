import * as THREE from 'three';

/**
 * Computes physical pillow-pouch surface Z-displacement for normalized UV coordinates (u, v in [0, 1]).
 * Models realistic snack wrapper behavior:
 * - Serrated / crimped flat heat seals at top and bottom margins
 * - Smoothly inflated central pillow belly tapering toward side seams
 */
function computePillowThickness(u: number, v: number, isStandUpPouch: boolean): number {
  const dx = Math.abs(u - 0.5) * 2; // 0 at center, 1 at side edge
  const dy = Math.abs(v - 0.5) * 2; // 0 at center, 1 at top/bottom edge

  // Taper completely to zero before inner contour edges so curved pouch photos seal cleanly at 90deg side-on
  const edgeSealX = Math.max(0, Math.min(1, (0.90 - dx) / 0.14));
  const edgeSealY = Math.max(0, Math.min(1, (0.95 - dy) / 0.08));
  const perimeterPinch = edgeSealX * edgeSealY;

  // Top & bottom flat heat-seal zones
  const sealStart = isStandUpPouch ? 0.80 : 0.82;
  const sidePinch = Math.pow(Math.max(0, 1 - Math.pow(dx, 2.35)), 0.85);

  if (dy >= sealStart) {
    // Crimped foil ridges inside top/bottom seal bands
    const crimpWave = Math.sin(v * Math.PI * 64) * 0.004;
    return (0.009 + crimpWave * 0.4) * perimeterPinch;
  }

  // Smooth transition from flat heat seal into puffed belly
  const vyNorm = dy / sealStart; // 0..1 inside main pouch body
  const verticalBell = Math.pow(Math.max(0, 1 - Math.pow(vyNorm, 2.5)), 0.72);

  // Stand-up pouch slightly fuller near lower gusset (v closer to 0)
  const gussetBias = isStandUpPouch ? 1 + (0.5 - v) * 0.28 : 1;
  const maxHalfDepth = isStandUpPouch ? 0.21 : 0.175;

  return (0.009 + maxHalfDepth * sidePinch * verticalBell * gussetBias) * perimeterPinch;
}

/**
 * Builds front and back pillow-pouch BufferGeometries with distortion-free planar UVs.
 * Front faces +Z; back faces -Z with horizontally un-mirrored UVs so back packaging text reads correctly.
 */
export function createPillowPouchGeometries(
  aspectRatio: number,
  height = 2.45,
  isStandUpPouch = false
): { front: THREE.BufferGeometry; back: THREE.BufferGeometry } {
  const width = height * aspectRatio;
  const segX = 22;
  const segY = 30;

  const buildHalf = (isFront: boolean): THREE.BufferGeometry => {
    const geom = new THREE.BufferGeometry();
    const cols = segX + 1;
    const rows = segY + 1;
    const positions = new Float32Array(cols * rows * 3);
    const uvs = new Float32Array(cols * rows * 2);
    const indices: number[] = [];

    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY; // 0 bottom -> 1 top
      const y = (v - 0.5) * height;
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX; // 0 left -> 1 right
        const x = (u - 0.5) * width;
        const zMag = computePillowThickness(u, v, isStandUpPouch);
        const z = isFront ? zMag : -zMag;

        const idx = iy * cols + ix;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        // Back side mirrors U so text reads left-to-right when rotated 180deg around Y
        uvs[idx * 2] = isFront ? u : 1 - u;
        uvs[idx * 2 + 1] = v;
      }
    }

    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * cols + ix;
        const b = a + 1;
        const c = a + cols;
        const d = c + 1;

        if (isFront) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  };

  return {
    front: buildHalf(true),
    back: buildHalf(false),
  };
}

/**
 * Generates a clean neutral metallic foil back texture matching the exact alpha silhouette
 * of an official front-only wrapper PNG, without inventing any nutrition table or barcode.
 */
export function createNeutralFoilBackTexture(
  frontImage: HTMLImageElement,
  foilHex: string
): THREE.CanvasTexture {
  const w = Math.min(512, frontImage.naturalWidth || 512);
  const h = Math.round((w / (frontImage.naturalWidth || 1)) * (frontImage.naturalHeight || 1)) || 512;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Draw horizontally flipped front image solely to capture exact mirrored alpha silhouette
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(frontImage, 0, 0, w, h);
  ctx.restore();

  // Fill inside alpha mask using source-in with subtle brushed metallic foil gradient
  ctx.globalCompositeOperation = 'source-in';

  const baseColor = new THREE.Color(foilHex);
  const lighter = baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.22);
  const darker = baseColor.clone().lerp(new THREE.Color('#000000'), 0.28);

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, `#${darker.getHexString()}`);
  grad.addColorStop(0.28, `#${baseColor.getHexString()}`);
  grad.addColorStop(0.5, `#${lighter.getHexString()}`);
  grad.addColorStop(0.74, `#${baseColor.getHexString()}`);
  grad.addColorStop(1, `#${darker.getHexString()}`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical center fin-seal seam & top/bottom horizontal crimp shading (purely structural)
  ctx.globalCompositeOperation = 'source-atop';
  const seamGrad = ctx.createLinearGradient(w * 0.45, 0, w * 0.55, 0);
  seamGrad.addColorStop(0, 'rgba(0,0,0,0)');
  seamGrad.addColorStop(0.45, 'rgba(0,0,0,0.22)');
  seamGrad.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  seamGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = seamGrad;
  ctx.fillRect(w * 0.45, 0, w * 0.1, h);

  // Top and bottom seal horizontal rib bands
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let y = 4; y < h * 0.08; y += 5) {
    ctx.fillRect(0, y, w, 2);
  }
  for (let y = Math.floor(h * 0.92); y < h - 3; y += 5) {
    ctx.fillRect(0, y, w, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
