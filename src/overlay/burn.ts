import html2canvas from "html2canvas";
import { raiseToTopLayer, showInTopLayer } from "./mount.tsx";
import { stageTalkPage } from "./stage.ts";

export const BURN_MS = 1600;
const CELL = 8;
const MAX_EMBERS = 220;

type Ember = { x: number; y: number; vx: number; vy: number; life: number; hue: number; size: number };

export async function playPageBurn(): Promise<void> {
  const source = await captureBitmap();
  const canvas = document.createElement("canvas");
  canvas.id = "burn-the-page-canvas";
  canvas.setAttribute("data-burn-ms", String(BURN_MS));
  document.querySelector("#burn-the-page-canvas")?.remove();
  raiseToTopLayer(canvas);
  document.documentElement.append(canvas);
  showInTopLayer(canvas);
  stageTalkPage();

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.max(1, Math.floor(width * dpr));
  canvas.height = Math.max(1, Math.floor(height * dpr));
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483645;pointer-events:none;display:block;background:transparent;";
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    canvas.remove();
    return;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const noise = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const n =
        hash2(x, y) * 0.46 +
        hash2(x * 2 + 11, y * 3 - 7) * 0.32 +
        hash2(x * 5, y * 5 + 3) * 0.22;
      noise[y * cols + x] = n;
    }
  }

  const embers: Ember[] = [];
  const start = performance.now();

  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / BURN_MS);
      canvas.setAttribute("data-burn-progress", t.toFixed(3));
      drawFrame(ctx, source, width, height, cols, rows, noise, embers, t);
      if (t < 1) requestAnimationFrame(tick);
      else {
        canvas.remove();
        resolve();
      }
    };
    requestAnimationFrame(tick);
  });
}

async function captureBitmap(): Promise<CanvasImageSource | null> {
  try {
    const res = (await chrome.runtime.sendMessage({ type: "CAPTURE" })) as { ok?: boolean; dataUrl?: string } | undefined;
    if (res?.ok && res.dataUrl) {
      const img = new Image();
      img.src = res.dataUrl;
      await img.decode();
      return img;
    }
  } catch {}
  try {
    return await html2canvas(document.body, {
      width: window.innerWidth,
      height: window.innerHeight,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      x: 0,
      y: window.scrollY,
      scrollX: 0,
      scrollY: -window.scrollY,
      useCORS: true,
      logging: false,
      scale: Math.min(1.5, window.devicePixelRatio || 1),
      backgroundColor: "#1a120c",
    });
  } catch {
    return null;
  }
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource | null,
  width: number,
  height: number,
  cols: number,
  rows: number,
  noise: Float32Array,
  embers: Ember[],
  t: number,
): void {
  ctx.clearRect(0, 0, width, height);
  if (source) ctx.drawImage(source, 0, 0, width, height);
  else {
    ctx.fillStyle = "rgba(18, 6, 2, 0.72)";
    ctx.fillRect(0, 0, width, height);
  }

  const grow = t * 1.34;
  for (let y = 0; y < rows; y += 1) {
    const ny = y / rows;
    for (let x = 0; x < cols; x += 1) {
      const n = noise[y * cols + x] ?? 0.5;
      const nx = x / cols;
      const inPlayer = nx < 0.56 && ny > 0.02 && ny < 0.58;
      const clutter = Math.min(1, Math.max(0, nx - 0.5) * 2.1 + Math.max(0, ny - 0.48) * 1.6 + Math.max(0, 0.1 - ny) * 2.4);
      const ignite = inPlayer ? 0.8 + n * 0.18 : 0.03 + (1 - clutter) * 0.2 + n * 0.26;
      const heat = grow - ignite;
      const px = x * CELL;
      const py = y * CELL;
      if (heat > 0.16) {
        ctx.clearRect(px, py, CELL + 1, CELL + 1);
      } else if (heat > 0) {
        const glow = heat / 0.16;
        ctx.fillStyle = `rgba(${Math.floor(20 + glow * 10)}, ${Math.floor(6 + glow * 4)}, 2, ${0.55 + glow * 0.4})`;
        ctx.fillRect(px, py, CELL, CELL);
        ctx.fillStyle = `rgba(255, ${Math.floor(90 + glow * 90)}, ${Math.floor(20 + glow * 40)}, ${0.35 + glow * 0.45})`;
        ctx.fillRect(px, py + CELL * (1 - glow), CELL, Math.max(1, CELL * glow));
        if (embers.length < MAX_EMBERS && Math.random() < 0.045 + glow * 0.08) {
          embers.push({
            x: px + Math.random() * CELL,
            y: py + Math.random() * CELL,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -1.2 - Math.random() * 2.8,
            life: 0.45 + Math.random() * 0.55,
            hue: 18 + Math.random() * 28,
            size: 1.2 + Math.random() * 2.4,
          });
        }
      }
    }
  }

  for (let i = embers.length - 1; i >= 0; i -= 1) {
    const ember = embers[i];
    if (!ember) continue;
    ember.x += ember.vx;
    ember.y += ember.vy;
    ember.vy -= 0.04;
    ember.life -= 0.016;
    if (ember.life <= 0) {
      embers.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.fillStyle = `hsla(${ember.hue}, 100%, ${60 + ember.life * 20}%, ${Math.min(1, ember.life * 1.4)})`;
    ctx.arc(ember.x, ember.y, ember.size * (0.6 + ember.life), 0, Math.PI * 2);
    ctx.fill();
  }

  const fade = t > 0.82 ? (t - 0.82) / 0.18 : 0;
  if (fade > 0) {
    ctx.fillStyle = `rgba(8, 2, 0, ${fade * 0.35})`;
    ctx.fillRect(0, 0, width, height);
  }
}

function hash2(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n >>> 0) % 10000) / 10000;
}
