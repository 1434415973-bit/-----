import { useEffect, useRef, type CSSProperties } from "react";
import "./Waves.css";

class Grad {
  x: number;
  y: number;
  z: number;
  constructor(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  dot2(x: number, y: number) {
    return this.x * x + this.y * y;
  }
}

class Noise {
  grad3: Grad[];
  p: number[];
  perm: number[];
  gradP: (Grad | undefined)[];

  constructor(seed = 0) {
    this.grad3 = [
      new Grad(1, 1, 0),
      new Grad(-1, 1, 0),
      new Grad(1, -1, 0),
      new Grad(-1, -1, 0),
      new Grad(1, 0, 1),
      new Grad(-1, 0, 1),
      new Grad(1, 0, -1),
      new Grad(-1, 0, -1),
      new Grad(0, 1, 1),
      new Grad(0, -1, 1),
      new Grad(0, 1, -1),
      new Grad(0, -1, -1),
    ];
    this.p = [
      151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240,
      21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88,
      237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83,
      111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216,
      80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186,
      3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58,
      17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
      129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34, 242, 193,
      238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
      184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128,
      195, 78, 66, 215, 61, 156, 180,
    ];
    this.perm = new Array(512);
    this.gradP = new Array(512);
    this.seed(seed);
  }

  seed(seed: number) {
    let s = seed;
    if (s > 0 && s < 1) s *= 65536;
    s = Math.floor(s);
    if (s < 256) s |= s << 8;
    for (let i = 0; i < 256; i++) {
      const v =
        i & 1 ? this.p[i] ^ (s & 255) : this.p[i] ^ ((s >> 8) & 255);
      this.perm[i] = this.perm[i + 256] = v;
      this.gradP[i] = this.gradP[i + 256] = this.grad3[v % 12];
    }
  }

  fade(t: number) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  lerp(a: number, b: number, t: number) {
    return (1 - t) * a + t * b;
  }

  perlin2(x: number, y: number) {
    let X = Math.floor(x);
    let Y = Math.floor(y);
    x -= X;
    y -= Y;
    X &= 255;
    Y &= 255;
    const g00 = this.gradP[X + this.perm[Y]];
    const g01 = this.gradP[X + this.perm[Y + 1]];
    const g10 = this.gradP[X + 1 + this.perm[Y]];
    const g11 = this.gradP[X + 1 + this.perm[Y + 1]];
    const n00 = g00?.dot2(x, y) ?? 0;
    const n01 = g01?.dot2(x, y - 1) ?? 0;
    const n10 = g10?.dot2(x - 1, y) ?? 0;
    const n11 = g11?.dot2(x - 1, y - 1) ?? 0;
    const u = this.fade(x);
    return this.lerp(this.lerp(n00, n10, u), this.lerp(n01, n11, u), this.fade(y));
  }
}

type WavePoint = {
  x: number;
  y: number;
  wave: { x: number; y: number };
  cursor: { x: number; y: number; vx: number; vy: number };
};

type MouseState = {
  x: number;
  y: number;
  lx: number;
  ly: number;
  sx: number;
  sy: number;
  v: number;
  vs: number;
  a: number;
  set: boolean;
};

type WavesConfig = {
  lineColor: string;
  waveSpeedX: number;
  waveSpeedY: number;
  waveAmpX: number;
  waveAmpY: number;
  friction: number;
  tension: number;
  maxCursorMove: number;
  xGap: number;
  yGap: number;
  /** 1 = 每个网格点都算 Perlin（完整动效）；≥2 时用粗网格 + 插值省 CPU */
  noiseGridStep: number;
};

export type WavesProps = {
  lineColor?: string;
  backgroundColor?: string;
  waveSpeedX?: number;
  waveSpeedY?: number;
  waveAmpX?: number;
  waveAmpY?: number;
  xGap?: number;
  yGap?: number;
  friction?: number;
  tension?: number;
  maxCursorMove?: number;
  /** 0 = 每帧仿真；>0 时隔多少 ms 才推进波浪（省 CPU，波浪会略跳） */
  minFrameMs?: number;
  /** 越大越省算力（≥2 启用粗网格 Perlin）；默认 1 = 完整波浪细节 */
  noiseGridStep?: number;
  /** 画布内部分辨率倍数（相对 CSS 尺寸 × DPR）。<1 几乎不改变波浪公式，主要减轻 GPU 描边像素压力，观感略柔、往往更「丝滑」 */
  resolutionScale?: number;
  style?: CSSProperties;
  className?: string;
};

export default function Waves({
  lineColor = "black",
  backgroundColor = "transparent",
  waveSpeedX = 0.0125,
  waveSpeedY = 0.005,
  waveAmpX = 32,
  waveAmpY = 16,
  xGap = 10,
  yGap = 32,
  friction = 0.925,
  tension = 0.005,
  maxCursorMove = 100,
  minFrameMs = 0,
  noiseGridStep = 1,
  resolutionScale = 1,
  style = {},
  className = "",
}: WavesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const boundingRef = useRef({ width: 0, height: 0, left: 0, top: 0 });
  const noiseRef = useRef(new Noise(Math.random()));
  const linesRef = useRef<WavePoint[][]>([]);
  const mouseRef = useRef<MouseState>({
    x: -10,
    y: 0,
    lx: 0,
    ly: 0,
    sx: 0,
    sy: 0,
    v: 0,
    vs: 0,
    a: 0,
    set: false,
  });
  const configRef = useRef<WavesConfig>({
    lineColor,
    waveSpeedX,
    waveSpeedY,
    waveAmpX,
    waveAmpY,
    friction,
    tension,
    maxCursorMove,
    xGap,
    yGap,
    noiseGridStep,
  });
  const frameIdRef = useRef<number | null>(null);
  const minFrameMsRef = useRef(minFrameMs);
  const resolutionScaleRef = useRef(resolutionScale);

  useEffect(() => {
    minFrameMsRef.current = minFrameMs;
  }, [minFrameMs]);

  useEffect(() => {
    resolutionScaleRef.current = resolutionScale;
  }, [resolutionScale]);

  useEffect(() => {
    configRef.current = {
      lineColor,
      waveSpeedX,
      waveSpeedY,
      waveAmpX,
      waveAmpY,
      friction,
      tension,
      maxCursorMove,
      xGap,
      yGap,
      noiseGridStep,
    };
  }, [
    lineColor,
    waveSpeedX,
    waveSpeedY,
    waveAmpX,
    waveAmpY,
    friction,
    tension,
    maxCursorMove,
    xGap,
    yGap,
    noiseGridStep,
  ]);

  useEffect(() => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const el = canvasRef.current;
    const root = containerRef.current;
    if (!(el && root)) return;

    const canvasEl = el;
    const containerEl = root;

    const ctx =
      canvasEl.getContext("2d", {
        alpha: true,
        desynchronized: true,
      }) ?? canvasEl.getContext("2d");
    if (!ctx) return;
    const canvasCtx = ctx;
    ctxRef.current = canvasCtx;

    function setSize() {
      boundingRef.current = containerEl.getBoundingClientRect();
      const { width, height } = boundingRef.current;
      const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
      const rs = Math.min(1, Math.max(0.45, resolutionScaleRef.current));
      canvasEl.width = Math.max(1, Math.floor(width * dpr * rs));
      canvasEl.height = Math.max(1, Math.floor(height * dpr * rs));
      canvasCtx.setTransform(dpr * rs, 0, 0, dpr * rs, 0, 0);
      canvasCtx.imageSmoothingEnabled = true;
      canvasCtx.imageSmoothingQuality = "high";
      canvasCtx.lineJoin = "round";
      canvasCtx.lineCap = "round";
    }

    function setLines() {
      const { width, height } = boundingRef.current;
      linesRef.current = [];
      const oWidth = width + 200;
      const oHeight = height + 30;
      const { xGap: xG, yGap: yG } = configRef.current;
      const totalLines = Math.ceil(oWidth / xG);
      const totalPoints = Math.ceil(oHeight / yG);
      const xStart = (width - xG * totalLines) / 2;
      const yStart = (height - yG * totalPoints) / 2;
      for (let i = 0; i <= totalLines; i++) {
        const pts: WavePoint[] = [];
        for (let j = 0; j <= totalPoints; j++) {
          pts.push({
            x: xStart + xG * i,
            y: yStart + yG * j,
            wave: { x: 0, y: 0 },
            cursor: { x: 0, y: 0, vx: 0, vy: 0 },
          });
        }
        linesRef.current.push(pts);
      }
    }

    function bilinear(
      q00: number,
      q10: number,
      q01: number,
      q11: number,
      tx: number,
      ty: number,
    ) {
      const x0 = q00 + (q10 - q00) * tx;
      const x1 = q01 + (q11 - q01) * tx;
      return x0 + (x1 - x0) * ty;
    }

    function movePoints(time: number) {
      const lines = linesRef.current;
      const mouse = mouseRef.current;
      const noise = noiseRef.current;
      const {
        waveSpeedX,
        waveSpeedY,
        waveAmpX,
        waveAmpY,
        friction: fr,
        tension: ten,
        maxCursorMove: maxM,
        noiseGridStep: rawStep,
      } = configRef.current;
      const gridStep = Math.max(1, Math.floor(rawStep));
      const ampMul = reduceMotion ? 0.35 : 1;
      const allowCursorPush = !reduceMotion;

      const applyWaveAndCursor = (
        p: WavePoint,
        move: number,
      ) => {
        p.wave.x = Math.cos(move) * waveAmpX * ampMul;
        p.wave.y = Math.sin(move) * waveAmpY * ampMul;

        const dx = p.x - mouse.sx;
        const dy = p.y - mouse.sy;
        const dist = Math.hypot(dx, dy);
        const l = Math.max(175, mouse.vs);
        if (allowCursorPush && dist < l) {
          const s = 1 - dist / l;
          const f = Math.cos(dist * 0.001) * s;
          p.cursor.vx += Math.cos(mouse.a) * f * l * mouse.vs * 0.00065;
          p.cursor.vy += Math.sin(mouse.a) * f * l * mouse.vs * 0.00065;
        }

        p.cursor.vx += (0 - p.cursor.x) * ten;
        p.cursor.vy += (0 - p.cursor.y) * ten;
        p.cursor.vx *= fr;
        p.cursor.vy *= fr;
        p.cursor.x += p.cursor.vx * 2;
        p.cursor.y += p.cursor.vy * 2;
        p.cursor.x = Math.min(maxM, Math.max(-maxM, p.cursor.x));
        p.cursor.y = Math.min(maxM, Math.max(-maxM, p.cursor.y));
      };

      if (lines.length === 0) return;

      if (gridStep <= 1) {
        lines.forEach((pts) => {
          pts.forEach((p) => {
            const move =
              noise.perlin2(
                (p.x + time * waveSpeedX) * 0.002,
                (p.y + time * waveSpeedY) * 0.0015,
              ) * 12;
            applyWaveAndCursor(p, move);
          });
        });
        return;
      }

      const nLines = lines.length;
      const nPts = lines[0]!.length;
      const cw = Math.ceil(nLines / gridStep) + 1;
      const ch = Math.ceil(nPts / gridStep) + 1;
      const coarse = new Float32Array(cw * ch);

      let k = 0;
      for (let ci = 0; ci < cw; ci++) {
        const li = Math.min(ci * gridStep, nLines - 1);
        const row = lines[li]!;
        for (let cj = 0; cj < ch; cj++) {
          const pj = Math.min(cj * gridStep, nPts - 1);
          const p = row[pj]!;
          coarse[k++] =
            noise.perlin2(
              (p.x + time * waveSpeedX) * 0.002,
              (p.y + time * waveSpeedY) * 0.0015,
            ) * 12;
        }
      }

      const sample = (ci: number, cj: number) => {
        const cci = Math.min(Math.max(ci, 0), cw - 1);
        const ccj = Math.min(Math.max(cj, 0), ch - 1);
        return coarse[cci * ch + ccj]!;
      };

      lines.forEach((pts, li) => {
        pts.forEach((p, pj) => {
          const ci = Math.floor(li / gridStep);
          const cj = Math.floor(pj / gridStep);
          const tx = (li - ci * gridStep) / gridStep;
          const ty = (pj - cj * gridStep) / gridStep;
          const move = bilinear(
            sample(ci, cj),
            sample(ci + 1, cj),
            sample(ci, cj + 1),
            sample(ci + 1, cj + 1),
            tx,
            ty,
          );
          applyWaveAndCursor(p, move);
        });
      });
    }

    function moved(point: WavePoint, withCursor = true) {
      const x =
        point.x + point.wave.x + (withCursor ? point.cursor.x : 0);
      const y =
        point.y + point.wave.y + (withCursor ? point.cursor.y : 0);
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    }

    function drawLines() {
      const { width, height } = boundingRef.current;
      const c = ctxRef.current;
      if (!c) return;
      c.clearRect(0, 0, width, height);
      c.beginPath();
      c.strokeStyle = configRef.current.lineColor;
      linesRef.current.forEach((points) => {
        let p1 = moved(points[0]!, false);
        c.moveTo(p1.x, p1.y);
        points.forEach((p, idx) => {
          const isLast = idx === points.length - 1;
          p1 = moved(p, !isLast);
          const p2 = moved(
            points[idx + 1] ?? points[points.length - 1]!,
            !isLast,
          );
          c.lineTo(p1.x, p1.y);
          if (isLast) c.moveTo(p2.x, p2.y);
        });
      });
      c.stroke();
    }

    let lastSimMs = 0;
    let simAccum = 0;

    function tick(t: number) {
      if (document.visibilityState === "hidden") {
        frameIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const mouse = mouseRef.current;
      mouse.sx += (mouse.x - mouse.sx) * 0.22;
      mouse.sy += (mouse.y - mouse.sy) * 0.22;
      const dx = mouse.x - mouse.lx;
      const dy = mouse.y - mouse.ly;
      const d = Math.hypot(dx, dy);
      mouse.v = d;
      mouse.vs += (d - mouse.vs) * 0.1;
      mouse.vs = Math.min(100, mouse.vs);
      mouse.lx = mouse.x;
      mouse.ly = mouse.y;
      mouse.a = Math.atan2(dy, dx);
      containerEl.style.setProperty("--cursor-x", `${mouse.sx}px`);
      containerEl.style.setProperty("--cursor-y", `${mouse.sy}px`);

      const gap = minFrameMsRef.current;
      if (gap <= 0 || t - lastSimMs >= gap) {
        lastSimMs = t;
        if (gap > 0) {
          simAccum += gap;
          movePoints(simAccum);
        } else {
          movePoints(t);
        }
        drawLines();
      }

      frameIdRef.current = requestAnimationFrame(tick);
    }

    function onResize() {
      setSize();
      setLines();
    }

    function updateMouse(x: number, y: number) {
      const mouse = mouseRef.current;
      const b = boundingRef.current;
      mouse.x = x - b.left;
      mouse.y = y - b.top;
      if (!mouse.set) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        mouse.set = true;
      }
    }

    function onMouseMove(e: MouseEvent) {
      updateMouse(e.clientX, e.clientY);
    }

    function onTouchMove(e: TouchEvent) {
      const touch = e.touches[0];
      if (touch) updateMouse(touch.clientX, touch.clientY);
    }

    setSize();
    setLines();

    if (reduceMotion) {
      movePoints(0);
      drawLines();
      function onResizeStatic() {
        setSize();
        setLines();
        movePoints(0);
        drawLines();
      }
      window.addEventListener("resize", onResizeStatic);
      return () => {
        window.removeEventListener("resize", onResizeStatic);
        ctxRef.current = null;
      };
    }

    const passiveMove: AddEventListenerOptions = { passive: true };
    frameIdRef.current = requestAnimationFrame(tick);
    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove, passiveMove);
    window.addEventListener("touchmove", onTouchMove, passiveMove);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove, passiveMove);
      window.removeEventListener("touchmove", onTouchMove, passiveMove);
      if (frameIdRef.current != null) {
        cancelAnimationFrame(frameIdRef.current);
      }
      ctxRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`waves ${className}`.trim()}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        margin: 0,
        padding: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor,
        ...style,
      }}
    >
      <canvas ref={canvasRef} className="waves-canvas" />
    </div>
  );
}
