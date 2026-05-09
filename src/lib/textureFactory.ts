/**
 * TextureFactory — Procedural material textures generated on <canvas>.
 * All textures are globally cached by (type + color) so they're only
 * computed once per session regardless of how many furniture pieces use them.
 *
 * Supports: wood · fabric · leather · metal
 * Each type provides:
 *   - albedo  (color/map)
 *   - bumpMap (grayscale height)
 */

import * as THREE from 'three';

// ─── Helpers ────────────────────────────────────────────────────────────────

const texCache = new Map<string, THREE.CanvasTexture>();

function cached(key: string, factory: () => THREE.CanvasTexture): THREE.CanvasTexture {
  if (texCache.has(key)) return texCache.get(key)!;
  const t = factory();
  texCache.set(key, t);
  return t;
}

/** Deterministic pseudo-random from a seed integer */
function rng(seed: number): number {
  const x = Math.sin(seed + 1) * 43758.5453123;
  return x - Math.floor(x);
}

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [128, 128, 128];
}

function clamp(v: number): number { return Math.max(0, Math.min(255, Math.round(v))); }

function makeCtx(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!];
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 8;
  return t;
}

// ─── WOOD ───────────────────────────────────────────────────────────────────

export function makeWoodAlbedo(color: string): THREE.CanvasTexture {
  return cached(`wood_alb_${color}`, () => {
    const W = 512, H = 512;
    const [c, ctx] = makeCtx(W, H);
    const [r, g, b] = hexToRgb(color);

    // Base fill
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);

    // Grain lines — wavy horizontal bands
    for (let i = 0; i < 60; i++) {
      const yBase = (i / 60) * H;
      const dark = -(12 + rng(i * 11) * 22);
      const light = 8 + rng(i * 17) * 14;
      const bright = rng(i * 7) > 0.6 ? dark : light;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= W; x += 16) {
        const wave = Math.sin((x / W) * Math.PI * 4 + rng(i) * 10) * 6 +
                     Math.sin((x / W) * Math.PI * 1.3 + rng(i * 2) * 5) * 3;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle = `rgb(${clamp(r+bright)},${clamp(g+bright*0.9)},${clamp(b+bright*0.7)})`;
      ctx.lineWidth = 1 + rng(i * 3) * 3.5;
      ctx.globalAlpha = 0.3 + rng(i * 13) * 0.5;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Knot clusters
    for (let k = 0; k < 3; k++) {
      const kx = rng(k * 300) * W, ky = rng(k * 400) * H;
      for (let ring = 0; ring < 6; ring++) {
        const rad = (ring + 1) * 10 + rng(k * ring) * 8;
        const grd = ctx.createRadialGradient(kx, ky, rad * 0.3, kx, ky, rad);
        grd.addColorStop(0, `rgba(${clamp(r-30)},${clamp(g-30)},${clamp(b-20)},0.18)`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.ellipse(kx, ky, rad, rad * 0.6, rng(k) * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return toTexture(c, 2, 2);
  });
}

export function makeWoodBump(): THREE.CanvasTexture {
  return cached('wood_bump', () => {
    const W = 512, H = 512;
    const [c, ctx] = makeCtx(W, H);
    ctx.fillStyle = '#777';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 60; i++) {
      const y = (i / 60) * H;
      const v = Math.round(80 + rng(i * 9) * 120);
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 16) {
        const wave = Math.sin((x / W) * Math.PI * 4 + rng(i) * 10) * 6;
        ctx.lineTo(x, y + wave);
      }
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 2 + rng(i * 5) * 4;
      ctx.globalAlpha = 0.55;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return toTexture(c, 2, 2);
  });
}

// ─── FABRIC ─────────────────────────────────────────────────────────────────

export function makeFabricAlbedo(color: string): THREE.CanvasTexture {
  return cached(`fab_alb_${color}`, () => {
    const S = 256;
    const [c, ctx] = makeCtx(S, S);
    const [r, g, b] = hexToRgb(color);
    const T = 6; // thread pixel size

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, S, S);

    // Warp threads (vertical) — lighter
    for (let col = 0; col < S; col += T) {
      for (let row = 0; row < S; row += T * 2) {
        const br = 14;
        ctx.fillStyle = `rgba(${clamp(r+br)},${clamp(g+br)},${clamp(b+br)},0.65)`;
        ctx.fillRect(col, row, T - 1, T - 1);
      }
    }

    // Weft threads (horizontal) — slightly darker, over/under weave
    for (let row = 0; row < S; row += T) {
      const isEven = Math.floor(row / T) % 2 === 0;
      for (let col = isEven ? 0 : T; col < S; col += T * 2) {
        const br = -10;
        ctx.fillStyle = `rgba(${clamp(r+br)},${clamp(g+br)},${clamp(b+br)},0.55)`;
        ctx.fillRect(col, row, T - 1, T - 1);
      }
    }

    // Fine thread borders
    ctx.strokeStyle = 'rgba(0,0,0,0.07)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < S; x += T) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke(); }
    for (let y = 0; y < S; y += T) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke(); }

    return toTexture(c, 5, 5);
  });
}

export function makeFabricBump(): THREE.CanvasTexture {
  return cached('fab_bump', () => {
    const S = 256, T = 6;
    const [c, ctx] = makeCtx(S, S);
    ctx.fillStyle = '#555';
    ctx.fillRect(0, 0, S, S);

    for (let col = 0; col < S; col += T) {
      for (let row = 0; row < S; row += T) {
        const raised = (Math.floor(col / T) + Math.floor(row / T)) % 2 === 0;
        const v = raised ? 200 : 90;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col + 1, row + 1, T - 2, T - 2);
      }
    }
    return toTexture(c, 5, 5);
  });
}

// ─── LEATHER ────────────────────────────────────────────────────────────────

export function makeLeatherAlbedo(color: string): THREE.CanvasTexture {
  return cached(`lth_alb_${color}`, () => {
    const W = 512, H = 512;
    const [c, ctx] = makeCtx(W, H);
    const [r, g, b] = hexToRgb(color);

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);

    // Pebbled bumps — lit from top-left
    for (let i = 0; i < 350; i++) {
      const px = rng(i * 37) * W;
      const py = rng(i * 71) * H;
      const rx = 5 + rng(i * 13) * 11;
      const ry = rx * (0.6 + rng(i * 19) * 0.4);
      const angle = rng(i) * Math.PI;

      // Highlight
      const grd = ctx.createRadialGradient(px - rx * 0.25, py - ry * 0.25, 0, px, py, Math.max(rx, ry));
      grd.addColorStop(0, `rgba(${clamp(r+22)},${clamp(g+20)},${clamp(b+18)},0.55)`);
      grd.addColorStop(0.65, `rgba(${clamp(r)},${clamp(g)},${clamp(b)},0.1)`);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, angle, 0, Math.PI * 2);
      ctx.fill();

      // Shadow rim
      const shd = ctx.createRadialGradient(px, py, Math.max(rx, ry) * 0.55, px, py, Math.max(rx, ry) * 1.1);
      shd.addColorStop(0, 'rgba(0,0,0,0)');
      shd.addColorStop(1, `rgba(0,0,0,0.18)`);
      ctx.fillStyle = shd;
      ctx.beginPath();
      ctx.ellipse(px, py, rx * 1.1, ry * 1.1, angle, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle crease lines
    for (let i = 0; i < 12; i++) {
      const y = rng(i * 500) * H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 8) {
        ctx.lineTo(x, y + (rng(i * x + 1) - 0.5) * 5);
      }
      ctx.strokeStyle = `rgba(0,0,0,0.05)`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    return toTexture(c, 3, 3);
  });
}

export function makeLeatherBump(): THREE.CanvasTexture {
  return cached('lth_bump', () => {
    const W = 512, H = 512;
    const [c, ctx] = makeCtx(W, H);
    ctx.fillStyle = '#4A4A4A';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 350; i++) {
      const px = rng(i * 37) * W, py = rng(i * 71) * H;
      const rx = 5 + rng(i * 13) * 11;
      const ry = rx * (0.6 + rng(i * 19) * 0.4);
      const angle = rng(i) * Math.PI;
      const grd = ctx.createRadialGradient(px - rx * 0.3, py - ry * 0.3, 0, px, py, Math.max(rx, ry));
      grd.addColorStop(0, 'rgba(255,255,255,0.55)');
      grd.addColorStop(0.6, 'rgba(160,160,160,0.2)');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    return toTexture(c, 3, 3);
  });
}

// ─── METAL ──────────────────────────────────────────────────────────────────

export function makeMetalAlbedo(color: string): THREE.CanvasTexture {
  return cached(`mtl_alb_${color}`, () => {
    const W = 512, H = 128;
    const [c, ctx] = makeCtx(W, H);
    const [r, g, b] = hexToRgb(color);

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);

    // Brushed lines (horizontal)
    for (let y = 0; y < H; y++) {
      const bright = (rng(y * 7) - 0.5) * 45;
      ctx.fillStyle = `rgba(${clamp(r+bright)},${clamp(g+bright)},${clamp(b+bright)},0.38)`;
      ctx.fillRect(0, y, W, 1);
    }

    // Fine directional scratches
    for (let i = 0; i < 80; i++) {
      const y = rng(i * 9) * H;
      const len = 40 + rng(i * 17) * 200;
      const x = rng(i * 23) * (W - len);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (rng(i) - 0.5));
      ctx.strokeStyle = `rgba(255,255,255,${0.03 + rng(i * 3) * 0.09})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }

    return toTexture(c, 4, 1);
  });
}

export function makeMetalBump(): THREE.CanvasTexture {
  return cached('mtl_bump', () => {
    const W = 512, H = 128;
    const [c, ctx] = makeCtx(W, H);
    ctx.fillStyle = '#666';
    ctx.fillRect(0, 0, W, H);

    for (let y = 0; y < H; y++) {
      const v = Math.round(80 + rng(y * 7) * 110);
      ctx.fillStyle = `rgba(${v},${v},${v},0.55)`;
      ctx.fillRect(0, y, W, 1);
    }
    return toTexture(c, 4, 1);
  });
}
