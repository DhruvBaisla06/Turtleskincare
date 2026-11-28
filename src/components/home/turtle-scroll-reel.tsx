"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

// ─── Local Image Slots (with generated studio fallbacks so nothing is broken) ─
// Replace these files in `public/images/scroll/` with your own Turtle photos!
const IMG_MAP: Record<string, string> = {
  table: "/images/macro-skin.jpg",
  target: "/images/hero-jar.jpg",
  "snap-1": "/images/hand-jar.jpg",
  "snap-2": "/images/skin-motion.jpg",
  "snap-3": "/images/macro-skin.jpg",
  "snap-4": "/images/hero-jar.jpg",
  "snap-5": "/images/hand-jar.jpg",
  "snap-6": "/images/skin-motion.jpg",
  "snap-7": "/images/macro-skin.jpg",
  "snap-8": "/images/hero-jar.jpg",
  "snap-9": "/images/hand-jar.jpg",
  "look-1": "/images/hero-jar.jpg",
  "look-2": "/images/hand-jar.jpg",
  "look-3": "/images/macro-skin.jpg",
  "look-4": "/images/skin-motion.jpg",
  "routine-1": "/images/skin-motion.jpg",
  "routine-2": "/images/hand-jar.jpg",
  "routine-3": "/images/macro-skin.jpg",
  "routine-4": "/images/hero-jar.jpg",
};

const img = (k: string) => IMG_MAP[k] || "/images/hero-jar.jpg";

export type TurtleScrollReelProps = {
  height?: string;
  preloader?: boolean;
  className?: string;
};

// Scattered Polaroid prints on the table
const PRINTS = [
  { k: "snap-1", x: 12.5, y: 22, w: 9.7, r: 16, d: 0.6 },
  { k: "snap-2", x: 25.8, y: 9.2, w: 6.2, r: -3, d: 0.3 },
  { k: "snap-3", x: 37.9, y: 17, w: 7.6, r: 16, d: 0.5 },
  { k: "snap-4", x: 52.6, y: 12.2, w: 6.9, r: -9, d: 0.4 },
  { k: "snap-5", x: 30.1, y: 35.3, w: 7.6, r: -12, d: 0.7 },
  { k: "snap-6", x: 11.6, y: 45.2, w: 9.7, r: 7, d: 0.8 },
  { k: "snap-7", x: 62, y: 42.8, w: 8.1, r: -12, d: 0.7 },
  { k: "snap-8", x: 81.4, y: 20.4, w: 8.1, r: 11, d: 0.5 },
  { k: "snap-9", x: 92.4, y: 39.4, w: 7.1, r: 6, d: 0.6 },
  { k: "snap-2", x: 81.1, y: 51.6, w: 9.7, r: -15, d: 0.9 },
  { k: "routine-1", x: 45, y: 51, w: 6.6, r: 9, d: 0.45 },
];

// The hero print the scroll dives into
const TARGET = { x: 46.6, y: 36, w: 6.9, r: -2 };

// 4 Turtle Skincare Looks / Rituals inside the phone
const LOOKS = [
  {
    a: "GOLD",
    b: "SERUM",
    pic: "look-1",
    alt: "Turtle Gold Serum",
    note: "24K radiance for everyday skin.",
    bg: "radial-gradient(120% 90% at 18% 30%, #6b4e3d 0%, #453024 45%, #2d201b 100%)",
    ink: "#FAF5F0",
    look: "sepia(.12) saturate(1.18) contrast(1.04) brightness(1.03)",
  },
  {
    a: "SUN",
    b: "SHIELD",
    pic: "look-2",
    alt: "Turtle Sunscreen Spray & Cream",
    note: "SPF 50+ protection, zero white cast.",
    bg: "radial-gradient(120% 90% at 30% 35%, #c97b63 0%, #9e6352 50%, #6b4337 100%)",
    ink: "#FAF5F0",
    look: "saturate(1.05) contrast(1.08) brightness(1.04)",
  },
  {
    a: "ALOE",
    b: "MIST",
    pic: "look-3",
    alt: "Turtle Cucumber + Aloe Vera Face Mist",
    note: "Instant hydration, anytime, anywhere.",
    bg: "radial-gradient(120% 90% at 28% 40%, #7A5342 0%, #3E281F 52%, #160E0B 100%)",
    ink: "#F7F0E8",
    look: "saturate(.95) contrast(.98) brightness(1.06)",
  },
  {
    a: "NIGHT",
    b: "REPAIR",
    pic: "look-4",
    alt: "Turtle Red Wine Serum",
    note: "Antioxidant glow while you sleep.",
    bg: "radial-gradient(120% 90% at 22% 30%, #5c3a32 0%, #3e2721 50%, #241915 100%)",
    ink: "#FAF5F0",
    look: "saturate(1.2) contrast(1.12) brightness(.98)",
  },
];

// 5 x 6 dot-matrix digits for the winding preloader
const DIGITS = [
  "011101000110001100011000101110",
  "001000110000100001000010001110",
  "011101000100011001100110011111",
  "111100000101110000010000111110",
  "001100101010010111110001000010",
  "111111000011110000010000111110",
  "011101000011110100011000101110",
  "111110000100010001000100001000",
  "011101000101110100011000101110",
  "011101000110001011110000101110",
];

const REEL = {
  screens: 10.4,
  diveFrom: 0.15,
  diveTo: 2.2,
  photoTo: 2.6,
  foldTo: 3.6,
  stockLen: 1,
  stocks: 4,
  ejectFrom: 8.4,
  ejectTo: 9.4,
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

function reelState(s: number) {
  const dt = clamp01((s - REEL.diveFrom) / (REEL.diveTo - REEL.diveFrom));
  const dive = smooth(dt);
  const fold = smooth((s - REEL.photoTo) / (REEL.foldTo - REEL.photoTo));
  const raw = Math.floor((s - REEL.foldTo) / REEL.stockLen);
  const stock = raw < 0 ? -1 : Math.min(REEL.stocks - 1, raw);
  const eject = clamp01((s - REEL.ejectFrom) / (REEL.ejectTo - REEL.ejectFrom));
  return { dive, fold, stock, eject };
}

function diveScale(e: number, full: number) {
  const g = 1 - Math.pow(1 - e, 1.6);
  return Math.exp(Math.log(full) * g);
}

function tornPolygon(seed: number) {
  let a = seed;
  const rnd = () => {
    a = (a * 9301 + 49297) % 233280;
    return a / 233280;
  };
  const pts: string[] = [];
  let y = 50;
  for (let x = 0; x <= 100; x += 0.5) {
    y += (rnd() - 0.5) * 16 + (50 - y) * 0.12;
    pts.push(
      x.toFixed(2) +
        "% " +
        Math.max(8, Math.min(92, y + (rnd() > 0.93 ? rnd() * 18 : 0))).toFixed(1) +
        "%"
    );
  }
  return "polygon(0% 100%," + pts.join(",") + ",100% 100%)";
}
const TORN = tornPolygon(7);
const RIM = tornPolygon(7).replace(/ (\d+(\.\d+)?)%/g, (_m, n) => " " + Math.max(0, Number(n) - 9).toFixed(1) + "%");

function codeCells() {
  const n = 11;
  let a = 41;
  const rnd = () => {
    a = (a * 9301 + 49297) % 233280;
    return a / 233280;
  };
  const cells: { x: number; y: number; on: boolean; delay: number }[] = [];
  const finder = (x: number, y: number, ox: number, oy: number) => {
    const fx = x - ox;
    const fy = y - oy;
    if (fx < 0 || fy < 0 || fx > 2 || fy > 2) return null;
    return true;
  };
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const f = finder(x, y, 0, 0) ?? finder(x, y, n - 3, 0) ?? finder(x, y, 0, n - 3);
      const inGap =
        (x === 3 && y < 4) ||
        (y === 3 && x < 4) ||
        (x === n - 4 && y < 4) ||
        (y === 3 && x > n - 5) ||
        (x === 3 && y > n - 5) ||
        (y === n - 4 && x < 4);
      const on = f !== null ? true : inGap ? false : rnd() > 0.48;
      cells.push({ x, y, on, delay: Math.round(rnd() * 700) });
    }
  }
  return cells;
}
const CODE = codeCells();

function Matrix({ value }: { value: number }) {
  const s = String(Math.max(0, Math.min(99, value))).padStart(2, "0");
  return (
    <div className="sr-matrix" aria-hidden="true">
      {[0, 1].map((i) => (
        <div className="sr-digit" key={i}>
          {DIGITS[Number(s[i])].split("").map((b, j) => (
            <i key={j} className={b === "1" ? "sr-dot sr-on" : "sr-dot"} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Print({
  k,
  cls,
  style,
  frame,
  eager,
  look,
}: {
  k: string;
  cls?: string;
  style?: React.CSSProperties;
  frame?: string;
  eager?: boolean;
  look?: string;
}) {
  return (
    <div className={"sr-print " + (cls || "")} style={style}>
      <div className={"sr-print-in " + (frame || "")}>
        <img
          src={img(k)}
          alt=""
          draggable={false}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          style={look ? { filter: look } : undefined}
        />
      </div>
    </div>
  );
}

function TurtleScreen({ stock, photoRef }: { stock: number; photoRef?: React.Ref<HTMLDivElement> }) {
  const s = LOOKS[Math.max(0, stock)];
  return (
    <div className="sr-screen">
      <div className="sr-bar">
        <span className="sr-chip">🐢 Ritual 0{Math.max(1, stock + 1)}</span>
        <span className="sr-icons">
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="sr-shot" ref={photoRef}>
        <div className="sr-frames">
          {LOOKS.map((f, i) => (
            <img
              key={f.pic + i}
              src={img(f.pic)}
              alt={i === Math.max(0, stock) ? f.alt : ""}
              draggable={false}
              className={i === Math.max(0, stock) ? "sr-is" : ""}
              style={{ filter: f.look }}
            />
          ))}
        </div>
        <span key={"blink" + stock} className={stock > 0 ? "sr-blink sr-go" : "sr-blink"} />
        <span className="sr-shot-btn" />
        <div className="sr-shot-chips">
          <span>✨ Glow</span>
          <span>SPF 50+</span>
          <span>🐢 Clean</span>
        </div>
      </div>
      <div className="sr-meta">
        <span>{s.a + " " + s.b}</span>
        <span>In Stock</span>
      </div>
      <div className="sr-controls">
        <span className="sr-thumb">
          <img
            key={stock}
            src={img(stock > 0 ? LOOKS[stock - 1].pic : "snap-5")}
            alt=""
            draggable={false}
            style={{ filter: stock > 0 ? LOOKS[stock - 1].look : undefined }}
          />
        </span>
        <span className="sr-shutter" />
        <span className="sr-flip" />
      </div>
    </div>
  );
}

export function TurtleScrollReel({
  height = "100svh",
  preloader = true,
  className = "",
}: TurtleScrollReelProps) {
  const root = useRef<HTMLDivElement | null>(null);
  const reel = useRef<HTMLDivElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const far = useRef<HTMLDivElement | null>(null);
  const near = useRef<HTMLDivElement | null>(null);
  const target = useRef<HTMLDivElement | null>(null);
  const words = useRef<HTMLDivElement | null>(null);
  const bleed = useRef<HTMLDivElement | null>(null);
  const flash = useRef<HTMLDivElement | null>(null);
  const card = useRef<HTMLDivElement | null>(null);
  const phone = useRef<HTMLDivElement | null>(null);
  const shot = useRef<HTMLDivElement | null>(null);
  const eject = useRef<HTMLDivElement | null>(null);
  const party = useRef<HTMLDivElement | null>(null);

  const [count, setCount] = useState(1);
  const [phase, setPhase] = useState(preloader ? "wind" : "open");
  const [stock, setStock] = useState(-1);

  // Winding counter + shutter slit
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!preloader || reduce) {
      setPhase("open");
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const timers: number[] = [];
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setCount(1 + Math.round(35 * (1 - Math.pow(1 - p, 1.8))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.push(window.setTimeout(() => setPhase("fade"), 1050));
    timers.push(window.setTimeout(() => setPhase("slit"), 1220));
    timers.push(window.setTimeout(() => setPhase("open"), 1550));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((x) => clearTimeout(x));
    };
  }, [preloader]);

  // Scroll + pointer choreography
  useEffect(() => {
    const el = root.current;
    const rl = reel.current;
    const st = stage.current;
    if (!el || !rl || !st) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let mx = 0;
    let my = 0;
    let cmx = 0;
    let cmy = 0;
    let lastStock = -2;
    let cs = NaN;
    let lastTime = performance.now();

    const reveals = Array.from(el.querySelectorAll("[data-reveal]")) as HTMLElement[];
    const depthEls = Array.from(el.querySelectorAll("[data-depth]")) as HTMLElement[];
    const party3d = Array.from(el.querySelectorAll("[data-float]")) as HTMLElement[];
    const scrubs = Array.from(el.querySelectorAll("[data-scrub]")) as HTMLElement[];

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // ─── 1. BATCH ALL DOM READS FIRST (prevents layout thrashing) ─────────
      const W = st.clientWidth;
      const H = st.clientHeight;
      const vh = window.innerHeight;
      const r = rl.getBoundingClientRect();
      const b = bleed.current;
      const sh = shot.current;
      const ph = phone.current;
      const ny = party.current;
      const slot = ny && (ny.querySelector(".sr-pc1-slot") as HTMLElement | null);

      const sr = sh ? sh.getBoundingClientRect() : null;
      const gr = st.getBoundingClientRect();
      const nr = ny ? ny.getBoundingClientRect() : null;
      const lr = slot ? slot.getBoundingClientRect() : null;

      const scrubTops = scrubs.map((n) => n.getBoundingClientRect().top);
      const revealTops = reveals.map((n) =>
        n.classList.contains("sr-in") ? Infinity : n.getBoundingClientRect().top
      );
      const partyRects = !reduce ? party3d.map((n) => n.getBoundingClientRect()) : [];

      // ─── 2. COMPUTE DELTA-TIME EXPONENTIAL SMOOTHING ─────────────────────
      const u = Math.max(W, H * 1.2) / 100;
      const want = -r.top / H;
      const alpha = 1 - Math.exp(-9.5 * dt);
      cs = !isFinite(cs) || reduce || Math.abs(want - cs) > 3 ? want : cs + (want - cs) * alpha;
      if (Math.abs(want - cs) < 0.0004) cs = want;
      const s = cs;
      const { dive, fold, stock: sk, eject: ej } = reelState(s);

      const pAlpha = 1 - Math.exp(-6.5 * dt);
      cmx += (mx - cmx) * pAlpha;
      cmy += (my - cmy) * pAlpha;

      // ─── 3. BATCH ALL GPU-COMPOSITED DOM WRITES ──────────────────────────
      el.style.setProperty("--u", u.toFixed(3) + "px");

      if (!reduce) {
        for (const d of depthEls) {
          const k = Number(d.dataset.depth) * (1 - dive);
          d.style.transform =
            "translate3d(" +
            (cmx * k * 18).toFixed(2) +
            "px," +
            (cmy * k * 12).toFixed(2) +
            "px,0) rotateX(24deg) rotate(var(--r))";
        }
      }

      const cx = (TARGET.x / 100) * W;
      const cy = (TARGET.y / 100) * H;
      const photoH = TARGET.w * u * 0.88;
      const S = diveScale(dive, Math.max(1.2, (H * 1.25) / photoH));
      const px = cx + (W / 2 - cx) * dive;
      const py = cy + (H / 2 - cy) * dive;
      const roll = 13 * Math.sin(Math.PI * Math.min(1, dive * 1.15));
      const tf =
        "translate3d(" +
        px.toFixed(1) +
        "px," +
        py.toFixed(1) +
        "px,0) rotate(" +
        roll.toFixed(2) +
        "deg) scale(" +
        S.toFixed(4) +
        ") translate3d(" +
        (-cx).toFixed(1) +
        "px," +
        (-cy).toFixed(1) +
        "px,0)";

      if (far.current) {
        far.current.style.transform = tf;
      }

      const slotEl = near.current && (near.current.firstChild as HTMLElement | null);
      if (slotEl) {
        slotEl.style.left = px.toFixed(1) + "px";
        slotEl.style.top = py.toFixed(1) + "px";
        slotEl.style.width = (TARGET.w * u * S).toFixed(1) + "px";
      }

      if (target.current) {
        target.current.style.transform =
          "rotate(" +
          roll.toFixed(2) +
          "deg) rotateX(" +
          (24 * Math.pow(1 - dive, 0.6)).toFixed(2) +
          "deg) rotate(" +
          (TARGET.r * (1 - dive)).toFixed(2) +
          "deg)";
      }

      if (words.current) {
        const w = clamp01(dive * 2.4);
        words.current.style.transform =
          "translate3d(" +
          (-w * 22).toFixed(2) +
          "vw," +
          (w * 26).toFixed(2) +
          "vh,0) scale(" +
          (1 + w * 0.6).toFixed(3) +
          ")";
        words.current.style.opacity = String(1 - clamp01(dive * 2.8));
      }

      if (card.current) {
        card.current.style.opacity = String(1 - clamp01(dive * 3));
        card.current.style.transform =
          "translate3d(0," + (clamp01(dive * 3) * 40).toFixed(1) + "px,0)";
        card.current.style.visibility = dive > 0.34 ? "hidden" : "visible";
      }

      if (flash.current) {
        flash.current.style.opacity = String(
          Math.max(0, 1 - Math.abs(s - REEL.diveTo) / 0.25) * 0.16
        );
      }

      if (b && sh && ph && sr) {
        const hand = clamp01((fold - 0.9) / 0.1);
        const show = dive > 0.82 && hand < 1;
        b.style.visibility = show ? "visible" : "hidden";
        b.style.opacity = String(clamp01((dive - 0.82) / 0.1) * (1 - hand));

        const slotW = TARGET.w * u * S;
        const ang = roll + TARGET.r * (1 - dive);
        const off = slotW * 0.065;
        const rad = (ang * Math.PI) / 180;
        const ax = px + Math.sin(rad) * off;
        const ay = py - Math.cos(rad) * off;
        const aw = slotW * 0.88;

        const g = smooth((s - REEL.diveTo) / (REEL.photoTo - REEL.diveTo));
        let cx2 = ax + (W / 2 - ax) * g;
        let cy2 = ay + (H / 2 - ay) * g;
        let w2 = aw + (W - aw) * g;
        let h2 = aw + (H - aw) * g;
        const zx = sr.left - gr.left + sr.width / 2;
        const zy = sr.top - gr.top + sr.height / 2;
        cx2 += (zx - cx2) * fold;
        cy2 += (zy - cy2) * fold;
        w2 += (sr.width - w2) * smooth(fold * 1.3);
        h2 += (sr.height - h2) * fold;

        b.style.left = (cx2 - w2 / 2).toFixed(1) + "px";
        b.style.top = (cy2 - h2 / 2).toFixed(1) + "px";
        b.style.width = w2.toFixed(1) + "px";
        b.style.height = h2.toFixed(1) + "px";
        b.style.transform = "rotate(" + (ang * (1 - g) * (1 - fold)).toFixed(2) + "deg)";
        b.style.borderRadius = (fold * 10).toFixed(1) + "px";
        ph.style.opacity = String(smooth((fold - 0.45) / 0.55));
        ph.style.setProperty("--shot", hand.toFixed(3));
        el.style.setProperty("--fold", fold.toFixed(3));
      }

      if (sk !== lastStock) {
        lastStock = sk;
        setStock(sk);
      }

      if (eject.current && nr && lr && sr) {
        const e = smooth(ej);
        const x0 = sr.left + sr.width / 2 - nr.left;
        const y0 = sr.top + sr.height * 0.55 - nr.top;
        const x1 = lr.left + lr.width / 2 - nr.left;
        const y1 = lr.top + lr.height / 2 - nr.top;
        const w0 = sr.width * 0.92;
        const w1 = lr.width;
        const ww = w0 + (w1 - w0) * e;
        eject.current.style.width = ww.toFixed(1) + "px";
        eject.current.style.opacity = ej > 0 ? String(clamp01(ej * 6)) : "0";
        eject.current.style.transform =
          "translate3d(" +
          (x0 + (x1 - x0) * e - ww / 2).toFixed(1) +
          "px," +
          (y0 + (y1 - y0) * e - ww * 0.62).toFixed(1) +
          "px,0) rotate(" +
          (-5 * e + 4 * Math.sin(Math.PI * e)).toFixed(2) +
          "deg)";
      }

      for (let i = 0; i < scrubs.length; i++) {
        const n = scrubs[i];
        const k = reduce ? 0 : clamp01((scrubTops[i] - vh * 0.5) / (vh * 0.4));
        n.style.opacity = String(1 - k * 0.55);
        n.style.transform =
          "translate3d(" + (-k * 5).toFixed(2) + "vw,0,0) scale(" + (1 + k * 0.06).toFixed(3) + ")";
      }

      for (let i = 0; i < reveals.length; i++) {
        if (revealTops[i] < vh * 0.82) {
          reveals[i].classList.add("sr-in");
        }
      }

      if (!reduce) {
        for (let i = 0; i < party3d.length; i++) {
          const n = party3d[i];
          const rr = partyRects[i];
          const k = Number(n.dataset.float);
          n.style.transform =
            "translate3d(0," +
            ((rr.top + rr.height / 2 - vh / 2) * -k * 0.25).toFixed(1) +
            "px,0) rotate(var(--r,0deg))";
        }
      }

      if (Math.abs(mx - cmx) > 0.002 || Math.abs(my - cmy) > 0.002 || cs !== want) {
        raf = requestAnimationFrame(frame);
      }
    };

    const ask = () => {
      if (!raf) {
        lastTime = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const move = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      ask();
    };

    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("pointermove", move, { passive: true });
    const ro = new ResizeObserver(ask);
    ro.observe(st);
    ask();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      window.removeEventListener("pointermove", move);
      ro.disconnect();
    };
  }, []);

  const jump = (dir: number) => {
    const rl = reel.current;
    const st = stage.current;
    if (!rl || !st) return;
    const next = Math.max(0, Math.min(LOOKS.length - 1, Math.max(0, stock) + dir));
    const H = st.clientHeight;
    const top =
      window.scrollY +
      rl.getBoundingClientRect().top +
      (REEL.foldTo + next * REEL.stockLen + 0.35) * H;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const cur = LOOKS[Math.max(0, stock)];

  return (
    <div
      ref={root}
      className={"sr-root " + className}
      data-phase={phase}
      style={{ "--h": height } as React.CSSProperties}
    >
      <style>{CSS}</style>

      {/* Winding counter preloader */}
      {phase !== "open" && (
        <div className="sr-loader" role="status" aria-label="Loading Turtle">
          <div className="sr-loader-in">
            <Matrix value={count} />
            <p className="sr-loader-label">TURTLE™ — SKIN, CONSIDERED</p>
          </div>
        </div>
      )}

      {/* Pinned Scroll Reel */}
      <section
        ref={reel}
        className="sr-reel"
        id="sr-top"
        style={{ height: "calc(var(--h) * " + REEL.screens + ")" }}
      >
        <div ref={stage} className="sr-stage" style={{ height }}>
          <div className="sr-films-bg">
            {LOOKS.map((s, i) => (
              <div
                key={i}
                className={"sr-film-bg" + (i === Math.max(0, stock) ? " sr-is" : "")}
                style={{ background: s.bg }}
              />
            ))}
          </div>

          <div
            className="sr-table"
            style={{ opacity: "calc(1 - var(--fold, 0) * 4)" } as React.CSSProperties}
          >
            <div ref={far} className="sr-layer">
              <img className="sr-felt" src={img("table")} alt="" draggable={false} />
              {PRINTS.map((p, i) => (
                <div
                  key={i}
                  className={p.y > 44 ? "sr-drop sr-low" : "sr-drop"}
                  data-depth={p.d}
                  style={
                    {
                      left: p.x + "%",
                      top: p.y + "%",
                      width: "calc(var(--u) * " + p.w + ")",
                      "--r": p.r + "deg",
                      "--i": String(i),
                    } as React.CSSProperties
                  }
                >
                  <Print k={p.k} />
                </div>
              ))}
            </div>
            <div ref={near} className="sr-layer sr-near">
              <div
                className="sr-drop sr-target-slot"
                style={
                  {
                    left: TARGET.x + "%",
                    top: TARGET.y + "%",
                    width: "calc(var(--u) * " + TARGET.w + ")",
                    "--i": "5",
                  } as React.CSSProperties
                }
              >
                <div ref={target} className="sr-target">
                  <Print k="target" eager />
                </div>
              </div>
            </div>
          </div>

          {/* Hero Copy */}
          <div ref={words} className="sr-hero-copy">
            <h1 className="sr-headline" aria-label="Your Skin. Your Turtle.">
              <span>YOUR SKIN.</span>
              <span>YOUR TURTLE.</span>
            </h1>
          </div>

          <div ref={card} className="sr-card-wrap">
            <div className="sr-card">
              <p>
                <strong>Your Skin. Your Rules. Your Turtle.</strong> Quality-focused,
                accessible skincare crafted for young India. Explore curated daily
                routines and thoughtful formulas that actually work.
              </p>
              <Link className="sr-btn" href="/shop">
                Explore Collection →
              </Link>
            </div>
          </div>

          <div ref={flash} className="sr-flash" />
          <div ref={bleed} className="sr-bleed">
            <img src={img("target")} alt="" draggable={false} />
          </div>

          {/* Phone + 4 Skincare Ritual Looks */}
          <div className="sr-films" id="sr-films" data-on={stock >= 0 ? "1" : "0"}>
            {LOOKS.map((s, i) => (
              <div
                key={i}
                className={
                  "sr-words" + (i === stock ? " sr-is" : i < stock ? " sr-gone" : "")
                }
                style={{ color: s.ink }}
                aria-hidden={i !== stock}
              >
                <span className="sr-w sr-wl">
                  <span>{s.a}</span>
                </span>
                <span className="sr-w sr-wr">
                  <span>{s.b}</span>
                </span>
              </div>
            ))}
            {LOOKS.map((s, i) => (
              <p
                key={"n" + i}
                className={"sr-note" + (i === stock ? " sr-is" : "")}
                style={{ color: s.ink }}
              >
                {s.note}
              </p>
            ))}
            <p className="sr-rule" style={{ color: cur.ink }}>
              Turtle&apos;s rule: simple routines, honest ingredients, zero overwhelm.
            </p>
            <div ref={phone} className="sr-phone">
              <div className="sr-notch" />
              <TurtleScreen stock={stock} photoRef={shot} />
            </div>
            <div className="sr-picker">
              <button type="button" aria-label="Previous look" onClick={() => jump(-1)}>
                &#8249;
              </button>
              <span>
                <b>Ritual</b> {cur.a} {cur.b}
              </span>
              <button type="button" aria-label="Next look" onClick={() => jump(1)}>
                &#8250;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Torn Sheet Pull-Up Section */}
      <section
        ref={party}
        className="sr-night"
        id="sr-routines"
        style={{ marginTop: "calc(var(--h) * -1)" }}
      >
        <div className="sr-rim" style={{ clipPath: RIM }} />
        <div className="sr-torn" style={{ clipPath: TORN }} />
        <div ref={eject} className="sr-eject">
          <Print
            k={LOOKS[LOOKS.length - 1].pic}
            look={LOOKS[LOOKS.length - 1].look}
            frame="sr-cream"
            eager
          />
        </div>

        {/* Block 1: Curated Routines */}
        <div className="sr-block sr-one" style={{ minHeight: height }}>
          <div className="sr-copy">
            <h2 className="sr-big" data-scrub="" aria-label="Curated Routines.">
              <span>CURATED.</span>
              <span>ROUTINES.</span>
            </h2>
            <p className="sr-para" data-reveal="">
              Don&apos;t know where to start? Pick a 3- or 4-step routine tailored for
              morning glow, night repair, deep hydration, or acne care — and add the
              complete set to your bag in one tap.
            </p>
            <div className="sr-cta" data-reveal="">
              <span>Morning • Night • Hydration • Acne Care</span>
              <Link className="sr-btn sr-btn-sm" href="/routines">
                View Routines
              </Link>
            </div>
          </div>

          <div className="sr-cluster">
            <div className="sr-pc1-slot">
              <div className="sr-pc1-static">
                <Print
                  k={LOOKS[LOOKS.length - 1].pic}
                  look={LOOKS[LOOKS.length - 1].look}
                  frame="sr-cream"
                />
              </div>
            </div>

            <div data-float="0.2" className="sr-code" data-reveal="">
              <div className="sr-code-grid">
                {CODE.map((c, i) => (
                  <i
                    key={i}
                    className={c.on ? "sr-c-on" : ""}
                    style={{ transitionDelay: c.delay + "ms" }}
                  />
                ))}
              </div>
              <span className="sr-stamp">TURTLE 10% OFF</span>
            </div>

            <div data-float="0.45" className="sr-pc sr-pc2" data-reveal="">
              <Print k="routine-2" frame="sr-cream" />
            </div>

            <div data-float="0.3" className="sr-mini" data-reveal="">
              <div className="sr-album">
                <img src={img("routine-1")} alt="Morning Glow Routine" draggable={false} loading="lazy" />
                <div className="sr-album-body">
                  <b>Morning Glow</b>
                  <small>4 steps · All Skin Types</small>
                  <div className="sr-album-row">
                    <img src={img("routine-2")} alt="" loading="lazy" />
                    <img src={img("routine-3")} alt="" loading="lazy" />
                    <img src={img("routine-4")} alt="" loading="lazy" />
                  </div>
                  <Link href="/routines/morning-glow-routine" className="sr-album-btn">
                    Shop Routine
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Block 2: Story & Routine Builder */}
        <div className="sr-block sr-two" id="sr-story" style={{ minHeight: height }}>
          <div className="sr-two-copy">
            <h2 className="sr-big sr-extrude" data-scrub="" aria-label="Meet Turtle">
              <span>MEET</span>
              <span>TURTLE</span>
            </h2>
            <p className="sr-para" data-reveal="">
              After studying in Australia, Zannat returned to India with a simple
              belief: skincare should be accessible without compromising your everyday
              budget or confidence.
            </p>
          </div>

          <div className="sr-form-phone" data-reveal="">
            <div className="sr-form">
              <div className="sr-form-top">
                <span>&#8249;</span>
                <small>Turtle Ritual</small>
                <span />
              </div>
              <div className="sr-progress">
                <i />
              </div>
              <b>Pick your daily glow</b>
              <div className="sr-field">Morning Glow Routine</div>
              <div className="sr-field sr-dim">All Skin Types</div>
              <div className="sr-row">
                <span>Step 01</span>
                <em>Face Wash</em>
                <u>₹299</u>
              </div>
              <div className="sr-row">
                <span>Step 02</span>
                <em>Gold Serum</em>
                <u>₹649</u>
              </div>
              <small className="sr-label">Featured</small>
              <div className="sr-covers">
                <img src={img("routine-1")} alt="" loading="lazy" />
                <img src={img("routine-2")} alt="" loading="lazy" />
                <img src={img("routine-3")} alt="" loading="lazy" />
              </div>
              <Link href="/shop" className="sr-next">
                Shop All Products
              </Link>
            </div>
          </div>

          <div className="sr-stack" aria-hidden="true">
            <div
              data-float="0.35"
              className="sr-ghost sr-lit"
              style={{ left: "6%", top: "2%", width: "40%", "--r": "-5deg" } as React.CSSProperties}
            >
              <Print k="routine-2" frame="sr-cream" />
            </div>
            <div
              data-float="0.6"
              className="sr-ghost sr-lit"
              style={{ left: "56%", top: "12%", width: "34%", "--r": "6deg" } as React.CSSProperties}
            >
              <Print k="routine-3" frame="sr-cream" />
            </div>
            <div
              data-float="0.5"
              className="sr-ghost sr-lit"
              style={{ left: "2%", top: "50%", width: "46%", "--r": "4deg" } as React.CSSProperties}
            >
              <Print k="snap-1" frame="sr-cream" />
            </div>
            <div
              data-float="0.8"
              className="sr-ghost sr-lit"
              style={{ left: "58%", top: "58%", width: "32%", "--r": "-7deg" } as React.CSSProperties}
            >
              <Print k="snap-4" frame="sr-cream" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const DISPLAY = '"Cormorant Garamond", "Playfair Display", Georgia, serif';
const SANS = '"DM Sans", ui-sans-serif, system-ui, sans-serif';
const EASE = "cubic-bezier(.2,.7,.2,1)";
const PHONE_H = "calc(var(--h) * .615)";
const PHONE_W = "calc(var(--h) * .331)";

const CSS =
  ".sr-root{--u:15px;--fold:0;--g:4.4%;--row:calc(var(--h) * .06);position:relative;width:100%;background:#2D201B;color:#FAF5F0;font-family:" +
  SANS +
  ";overflow-x:clip;-webkit-font-smoothing:antialiased}" +
  ".sr-root :where(a,button){color:inherit;text-decoration:none;font:inherit;background:none;border:0;padding:0;cursor:pointer}" +
  ".sr-root :where(h1,h2,p){margin:0;font-weight:inherit}" +
  ".sr-root img{max-width:none;display:block;user-select:none}" +
  // winding counter
  ".sr-loader{position:fixed;inset:0;z-index:60;pointer-events:none}" +
  ".sr-loader::before,.sr-loader::after{content:'';position:absolute;left:0;right:0;height:50.5%;background:linear-gradient(90deg,#3a2821 0%,#2d201b 45%,#1e1511 100%);transition:transform .42s cubic-bezier(.55,0,.75,.2)}" +
  ".sr-loader::before{top:0}.sr-loader::after{bottom:0}" +
  ".sr-root[data-phase=slit] .sr-loader::before{transform:translateY(-101%)}" +
  ".sr-root[data-phase=slit] .sr-loader::after{transform:translateY(101%)}" +
  ".sr-loader-in{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u) * 5.4);padding-bottom:4vh;transition:opacity .2s linear,filter .2s linear}" +
  ".sr-root[data-phase=fade] .sr-loader-in,.sr-root[data-phase=slit] .sr-loader-in{opacity:0;filter:blur(3px)}" +
  ".sr-matrix{display:flex;gap:calc(var(--u) * 2.3);max-width:92vw}" +
  ".sr-digit{display:grid;grid-template-columns:repeat(5,calc(var(--u) * 2.28));grid-auto-rows:calc(var(--u) * 2.08);place-items:center}" +
  ".sr-dot{width:calc(var(--u) * 2.1);height:calc(var(--u) * 2.1);border-radius:50%;background:#5c3a2e;opacity:0;transform:scale(.7);transition:opacity .14s linear,background-color .14s linear,transform .14s linear}" +
  ".sr-dot.sr-on{background:#E86A4A;opacity:1;transform:none;box-shadow:inset 0 -2px 3px rgba(45,32,27,.35)}" +
  ".sr-loader-label{font-family:" +
  DISPLAY +
  ";font-size:calc(var(--u) * 2.6);letter-spacing:.08em;text-transform:uppercase;color:#FAF5F0;line-height:1}" +
  // pinned reel
  ".sr-reel{position:relative;z-index:1}" +
  ".sr-stage{position:sticky;top:0;width:100%;overflow:hidden;background:radial-gradient(ellipse 65% 55% at 28% 42%,#7A5342 0%,#3B261E 48%,#160E0B 100%)}" +
  ".sr-films-bg,.sr-film-bg{position:absolute;inset:0}" +
  ".sr-film-bg{opacity:0;transition:opacity .8s ease}" +
  ".sr-film-bg.sr-is{opacity:1}" +
  ".sr-table{position:absolute;inset:0;transform-origin:50% 50%}" +
  ".sr-root[data-phase=open] .sr-table{animation:sr-settle 1.1s " +
  EASE +
  " both}" +
  "@keyframes sr-settle{from{transform:scale(1.14)}to{transform:none}}" +
  ".sr-layer{position:absolute;inset:0;transform-origin:0 0;perspective:1100px;will-change:transform}" +
  ".sr-felt{position:absolute;left:-3%;top:-3%;width:106%;height:106%;object-fit:cover;filter:brightness(1.04) saturate(.75) contrast(.92);opacity:.28}" +
  ".sr-drop{position:absolute;opacity:0;transform:translate(-50%,-50%) rotateX(24deg) rotate(var(--r));transform-style:preserve-3d}" +
  ".sr-root[data-phase=open] .sr-drop{animation:sr-drop .75s cubic-bezier(.22,.9,.3,1.06) both;animation-delay:calc(var(--i) * 42ms + 60ms)}" +
  "@keyframes sr-drop{from{opacity:0;transform:translate(-50%,-50%) translateY(-55%) rotateX(24deg) rotate(calc(var(--r) - 14deg)) scale(1.7)}35%{opacity:1}to{opacity:1;transform:translate(-50%,-50%) rotateX(24deg) rotate(var(--r))}}" +
  ".sr-target-slot{transform:translate(-50%,-50%);perspective:2400px}" +
  ".sr-root[data-phase=open] .sr-target-slot{animation-name:sr-drop-flat}" +
  "@keyframes sr-drop-flat{from{opacity:0;transform:translate(-50%,-50%) translateY(-55%) scale(1.7)}35%{opacity:1}to{opacity:1;transform:translate(-50%,-50%)}}" +
  ".sr-target{transform-origin:50% 50%}" +
  ".sr-print-in{background:#FAF5F0;padding:6% 6% 19%;box-shadow:9px 14px 18px rgba(45,32,27,.22),0 0 0 1px rgba(45,32,27,.06)}" +
  ".sr-print-in.sr-cream{background:#F5E9DF}" +
  ".sr-print-in img{width:100%;aspect-ratio:1/1;object-fit:cover;background:#EFE2D7}" +
  // hero copy
  ".sr-hero-copy{position:absolute;left:var(--g);bottom:6.6%;z-index:3;transform-origin:20% 100%;pointer-events:none}" +
  ".sr-headline{font-family:" +
  DISPLAY +
  ";font-size:calc(var(--u) * 9.8);line-height:.9;color:#F5EFE6;letter-spacing:-.01em;display:flex;flex-direction:column;transform:perspective(1000px) rotateX(22deg) rotate(-2.5deg) skewX(-6deg) scaleX(1.06);transform-origin:left bottom;text-shadow:0 2px 0 rgba(0,0,0,.55),0 14px 32px rgba(0,0,0,.75)}" +
  ".sr-headline span:first-child{padding-left:.2em}" +
  ".sr-root[data-phase=open] .sr-headline{animation:sr-rise 1s " +
  EASE +
  " both .15s}" +
  "@keyframes sr-rise{from{opacity:.4;filter:blur(6px)}to{opacity:1;filter:none}}" +
  ".sr-card-wrap{position:absolute;right:var(--g);bottom:6.6%;z-index:4;width:max(280px,26.4%)}" +
  ".sr-card{padding:calc(var(--u) * 1.45) calc(var(--u) * 1.45) calc(var(--u) * 1.6);background:rgba(45,32,27,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:16px;color:#FAF5F0;font-size:clamp(13px,calc(var(--u) * 1.04),16px);line-height:1.65}" +
  ".sr-root[data-phase=open] .sr-card{animation:sr-up .8s " +
  EASE +
  " both .45s}" +
  "@keyframes sr-up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}" +
  ".sr-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:calc(var(--u) * 1.3);padding:.9em 1.8em;border-radius:999px;background:#C97B63;color:#FAF5F0;font-weight:600;font-size:clamp(12px,calc(var(--u) * .92),14px);transition:transform .25s " +
  EASE +
  ",background .25s}" +
  ".sr-flash{position:absolute;inset:0;z-index:5;background:#FAF5F0;opacity:0;pointer-events:none}" +
  ".sr-bleed{position:absolute;z-index:8;overflow:hidden;visibility:hidden;left:0;top:0;will-change:transform,opacity}" +
  ".sr-bleed img{width:100%;height:100%;object-fit:cover;transform-origin:50% 45%}" +
  // phone + words
  ".sr-films{position:absolute;inset:0;z-index:7;pointer-events:none}" +
  ".sr-films[data-on='1'] .sr-rule{transform:none}" +
  ".sr-films[data-on='1'] .sr-picker{opacity:1;transform:translate(-50%,0);pointer-events:auto}" +
  ".sr-words{position:absolute;inset:0}" +
  ".sr-w{position:absolute;top:50%;font-family:" +
  DISPLAY +
  ";font-size:min(calc(var(--u) * 10.8),calc((50vw - " +
  PHONE_W +
  " / 2) / 4.7));line-height:1;letter-spacing:.01em;white-space:nowrap;opacity:0;filter:blur(16px);transition:opacity .6s ease,filter .75s " +
  EASE +
  ",transform .9s " +
  EASE +
  "}" +
  ".sr-w>span{display:inline-block}" +
  ".sr-wl{right:calc(50% + " +
  PHONE_W +
  " / 2 + var(--u) * 3.4);transform:translate(-26vw,-56%)}" +
  ".sr-wr{left:calc(50% + " +
  PHONE_W +
  " / 2 + var(--u) * 3.4);transform:translate(26vw,-56%)}" +
  ".sr-words.sr-is .sr-w{opacity:1;filter:none;transform:translate(0,-56%);transition-delay:.22s}" +
  ".sr-words.sr-gone .sr-w{transition-duration:.3s,.45s,.7s}" +
  ".sr-words.sr-gone .sr-wl{transform:translate(-14vw,-56%)}.sr-words.sr-gone .sr-wr{transform:translate(14vw,-56%)}" +
  ".sr-note,.sr-rule{position:absolute;font-size:clamp(13px,calc(var(--u) * 1.08),17px);line-height:1.55;opacity:0;transition:opacity .45s linear,transform .6s " +
  EASE +
  "}" +
  ".sr-note{left:var(--g);bottom:calc(var(--row) + 12px);transform:translateY(10px)}" +
  ".sr-note.sr-is{opacity:.9;transform:none}" +
  ".sr-rule{right:var(--g);bottom:calc(var(--row) + 12px);max-width:27%;text-align:right;transform:translateY(10px)}" +
  ".sr-films[data-on='1'] .sr-rule{opacity:.9}" +
  ".sr-phone{position:absolute;left:50%;top:49.5%;height:" +
  PHONE_H +
  ";width:" +
  PHONE_W +
  ";transform:translate(-50%,-50%);border-radius:calc(var(--h) * .052);background:#1b1411;box-shadow:0 0 0 calc(var(--h) * .006) #e8ddd3,0 0 0 calc(var(--h) * .008) #c4b0a2,0 30px 60px rgba(45,32,27,.35);opacity:0;--shot:0}" +
  ".sr-notch{position:absolute;left:50%;top:2.6%;width:30%;height:4.4%;transform:translateX(-50%);border-radius:999px;background:#0e0a09;z-index:2}" +
  ".sr-screen{position:absolute;inset:0;display:flex;flex-direction:column;padding:13% 6.5% 9%;font-size:calc(var(--h) * .0118);color:#FAF5F0}" +
  ".sr-bar{display:flex;justify-content:space-between;align-items:center;margin-bottom:5%}" +
  ".sr-chip{padding:.35em .9em;border-radius:999px;border:1px solid rgba(250,245,240,.25);font-weight:600}" +
  ".sr-icons{display:flex;gap:.6em}.sr-icons i{width:.9em;height:.9em;border-radius:3px;border:1.5px solid #e5d4c6}" +
  ".sr-shot{position:relative;aspect-ratio:.86;border-radius:10px;overflow:hidden;background:#2d201b}" +
  ".sr-frames{position:absolute;inset:0;opacity:var(--shot)}" +
  ".sr-frames img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.06);transition:opacity .5s ease .12s,transform .9s " +
  EASE +
  " .12s}" +
  ".sr-frames img.sr-is{opacity:1;transform:none}" +
  ".sr-blink{position:absolute;inset:0;background:#1b1411;opacity:0;pointer-events:none}" +
  ".sr-blink.sr-go{animation:sr-blink .42s ease-out}" +
  "@keyframes sr-blink{0%{opacity:0}18%{opacity:.92}100%{opacity:0}}" +
  ".sr-shot-btn{position:absolute;right:5%;top:4%;width:9%;aspect-ratio:1;border-radius:50%;background:rgba(45,32,27,.45);box-shadow:inset 0 0 0 1.5px rgba(250,245,240,.7);opacity:var(--shot)}" +
  ".sr-shot-chips{position:absolute;left:0;right:0;bottom:5%;display:flex;justify-content:center;gap:.5em;opacity:var(--shot)}" +
  ".sr-shot-chips span{padding:.3em .75em;border-radius:999px;background:rgba(45,32,27,.65);font-weight:600}" +
  ".sr-meta{display:flex;justify-content:space-between;margin-top:4%;font-size:.75em;letter-spacing:.14em;color:#D9C6B8;text-transform:uppercase}" +
  ".sr-controls{display:flex;justify-content:space-between;align-items:center;margin:auto 0;padding:0 3%}" +
  ".sr-thumb{width:16%;aspect-ratio:1;border-radius:7px;overflow:hidden;box-shadow:0 0 0 2px #FAF5F0}" +
  ".sr-thumb img{width:100%;height:100%;object-fit:cover}" +
  ".sr-shutter{width:24%;aspect-ratio:1;border-radius:50%;background:#FAF5F0;box-shadow:0 0 0 3px #1b1411,0 0 0 5px #FAF5F0}" +
  ".sr-flip{width:11%;aspect-ratio:1.2;border-radius:4px;border:2px solid #D9C6B8}" +
  ".sr-eject{position:absolute;left:0;top:0;z-index:5;opacity:0;pointer-events:none;will-change:transform}" +
  ".sr-pc1-slot{position:absolute;left:0;top:2%;width:28%;aspect-ratio:.83;pointer-events:none;z-index:3}" +
  ".sr-pc1-static{display:none;transform:rotate(-5deg)}" +
  ".sr-picker{position:absolute;left:50%;bottom:var(--row);height:46px;box-sizing:border-box;transform:translate(-50%,10px);display:flex;align-items:center;gap:12px;padding:6px;border-radius:999px;background:rgba(45,32,27,.45);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:inset 0 0 0 1px rgba(250,245,240,.22);color:#FAF5F0;font-size:clamp(12px,calc(var(--u) * .9),15px);opacity:0;transition:opacity .5s linear,transform .6s " +
  EASE +
  "}" +
  ".sr-picker b{font-weight:700;margin-right:.6em}.sr-picker span{min-width:13em;text-align:center}" +
  ".sr-picker button{width:34px;height:34px;border-radius:50%;background:rgba(250,245,240,.14);font-size:20px;line-height:1;display:grid;place-items:center;transition:background .2s}" +
  // torn night sheet
  ".sr-night{position:relative;z-index:3;background:linear-gradient(180deg,#2D201B 0%,#3a2820 35%,#2D201B 100%);color:#FAF5F0}" +
  ".sr-torn,.sr-rim{position:absolute;left:0;right:0;top:calc(var(--u) * -3);height:calc(var(--u) * 3.2);pointer-events:none}" +
  ".sr-torn{background:#2D201B}" +
  ".sr-rim{background:linear-gradient(90deg,#9E6352,#E86A4A 25%,#C97B63 50%,#E86A4A 75%,#9E6352)}" +
  ".sr-block{position:relative;overflow:visible}" +
  ".sr-one{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.92fr);gap:5vw;align-items:center;padding:calc(var(--u) * 7) var(--g)}" +
  ".sr-copy{position:relative;z-index:2;min-width:0}" +
  ".sr-big{font-family:" +
  DISPLAY +
  ";font-size:min(calc(var(--u) * 9.2),6.4vw);line-height:.92;color:#FAF5F0;display:flex;flex-direction:column;transform-origin:0 50%;text-shadow:0 5px 0 rgba(0,0,0,.25)}" +
  "[data-reveal]{transition:opacity .9s " +
  EASE +
  ",filter .9s " +
  EASE +
  ",transform 1s " +
  EASE +
  "}" +
  ".sr-para[data-reveal]{opacity:0;filter:blur(8px);transform:translateY(16px);transition-delay:.2s}" +
  ".sr-root .sr-in[data-reveal]{opacity:1;filter:none;transform:none}" +
  ".sr-para{margin-top:calc(var(--u) * 1.8);max-width:36ch;font-size:clamp(15px,calc(var(--u) * 1.2),19px);line-height:1.6;color:#EFE2D7}" +
  ".sr-cluster{position:relative;width:100%;aspect-ratio:1.15}" +
  ".sr-cta{display:inline-flex;align-items:center;gap:14px;margin-top:calc(var(--u) * 2.2);padding:6px 6px 6px 22px;border-radius:999px;background:rgba(250,245,240,.08);box-shadow:inset 0 0 0 1px rgba(250,245,240,.14);font-weight:500;font-size:clamp(12px,calc(var(--u) * .92),14px)}" +
  ".sr-cta[data-reveal]{opacity:0;transform:translateY(16px);transition-delay:.35s}" +
  ".sr-cluster>[data-reveal]{position:absolute;opacity:0;filter:blur(8px);transform:translateY(70px) scale(1.12) rotate(var(--r,0deg))}" +
  ".sr-root .sr-cluster>.sr-in{opacity:1;filter:none;transform:rotate(var(--r,0deg))}" +
  ".sr-pc2{left:2%;top:56%;width:27%;--r:3deg;z-index:3;transition-delay:.3s}" +
  ".sr-code{left:12%;top:18%;width:48%;aspect-ratio:.93;--r:4deg;background:#FAF5F0;border-radius:clamp(10px,calc(var(--u) * 1.2),20px);padding:7%;box-shadow:0 30px 50px rgba(0,0,0,.45);z-index:2}" +
  ".sr-code-grid{display:grid;grid-template-columns:repeat(11,1fr);width:100%;aspect-ratio:1}" +
  ".sr-code-grid i{aspect-ratio:1;background:#2D201B;opacity:0;transform:scale(.4);transition:opacity .2s linear,transform .3s " +
  EASE +
  "}" +
  ".sr-code.sr-in .sr-code-grid i{transform:none}.sr-code.sr-in .sr-code-grid i.sr-c-on{opacity:1}" +
  ".sr-stamp{display:block;margin-top:6%;font-family:ui-monospace,Menlo,monospace;letter-spacing:.2em;color:#C97B63;font-size:clamp(11px,calc(var(--u) * 1.3),20px);transform:rotate(-1.5deg)}" +
  ".sr-mini{right:2%;top:10%;width:27%;aspect-ratio:.54;--r:4deg;border-radius:calc(var(--u) * 2);background:#1b1411;box-shadow:0 0 0 4px #E5D4C6,0 30px 50px rgba(0,0,0,.5);overflow:hidden;z-index:1;transition-delay:.45s}" +
  ".sr-album{display:flex;flex-direction:column;height:100%;font-size:calc(var(--u) * .78)}" +
  ".sr-album>img{width:100%;height:46%;object-fit:cover}" +
  ".sr-album-body{display:flex;flex-direction:column;gap:.45em;padding:8% 8% 10%;flex:1;min-height:0}" +
  ".sr-album-body b{font-size:1.35em;font-weight:700}.sr-album-body small{color:#D9C6B8}" +
  ".sr-album-row{display:flex;gap:4%;margin-top:.4em}.sr-album-row img{width:30%;aspect-ratio:.8;object-fit:cover;border-radius:4px}" +
  ".sr-album-btn{margin-top:auto;padding:.7em;border-radius:999px;background:#C97B63;color:#FAF5F0;text-align:center;font-weight:600}" +
  ".sr-ghost{position:absolute;transform:rotate(var(--r));opacity:.32;filter:blur(1.5px)}" +
  ".sr-ghost.sr-lit{opacity:1;filter:none;pointer-events:auto;transition:transform .35s " +
  EASE +
  "}" +
  ".sr-two{display:grid;grid-template-columns:minmax(0,1.15fr) auto minmax(0,.85fr);gap:4vw;align-items:center;padding:calc(var(--u) * 6) var(--g)}" +
  ".sr-stack{position:relative;height:calc(var(--h) * .72)}" +
  ".sr-extrude{position:relative;z-index:3;line-height:1.08;color:#FAF5F0;text-shadow:0 -3px 0 #D9C6B8,0 -6px 0 #C4B0A2,0 -9px 0 #9E6352,0 26px 38px rgba(0,0,0,.5)}" +
  ".sr-form-phone{position:relative;width:min(calc(var(--h) * .42),30vw);aspect-ratio:.64;border-radius:calc(var(--h) * .05);background:#1b1411;box-shadow:0 0 0 5px #E5D4C6,0 40px 70px rgba(0,0,0,.55);transform:perspective(1200px) rotateX(8deg);z-index:2;overflow:hidden}" +
  ".sr-form-phone[data-reveal]{opacity:0;transform:translateY(90px) perspective(1200px) rotateX(24deg);filter:blur(6px)}" +
  ".sr-root .sr-form-phone.sr-in{opacity:1;filter:none;transform:perspective(1200px) rotateX(8deg)}" +
  ".sr-form{display:flex;flex-direction:column;gap:.9em;height:100%;box-sizing:border-box;padding:16% 9% 12%;font-size:calc(var(--h) * .0135);color:#FAF5F0}" +
  ".sr-form-top{display:flex;justify-content:space-between;align-items:center;color:#D9C6B8}.sr-form-top span:first-child{font-size:1.6em}" +
  ".sr-progress{height:3px;border-radius:3px;background:#3a2a23}.sr-progress i{display:block;width:55%;height:100%;border-radius:3px;background:#E86A4A}" +
  ".sr-form b{font-size:1.5em;font-weight:700;margin-top:.4em}.sr-label{color:#D9C6B8;margin-top:.4em}" +
  ".sr-field{padding:.9em 1em;border-radius:8px;background:#261b17;box-shadow:inset 0 0 0 1px #423029}.sr-field.sr-dim{color:#C4B0A2}" +
  ".sr-row{display:flex;gap:.8em;align-items:center;font-size:.92em}.sr-row span{width:5.4em;color:#D9C6B8}.sr-row em{font-style:normal;flex:1}.sr-row u{text-decoration:none;font-weight:600;color:#E86A4A}" +
  ".sr-covers{display:grid;grid-template-columns:repeat(3,1fr);gap:.6em}.sr-covers img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;opacity:.6}.sr-covers img:first-child{opacity:1;box-shadow:0 0 0 2px #E86A4A}" +
  ".sr-next{margin-top:auto;padding:.9em;border-radius:999px;background:#C97B63;color:#FAF5F0;text-align:center;font-weight:700}" +
  ".sr-btn-sm{margin:0;padding:.85em 1.6em}" +
  "@media (hover:hover) and (pointer:fine){" +
  ".sr-btn:hover{background:#E86A4A;transform:translateY(-2px)}" +
  ".sr-picker button:hover{background:rgba(250,245,240,.28)}" +
  ".sr-ghost.sr-lit:hover{transform:rotate(0deg) scale(1.06)}" +
  "}" +
  "@media (max-width:767px){" +
  ".sr-hero-copy{left:var(--g);bottom:31%}.sr-headline{font-size:14vw}" +
  ".sr-card-wrap{left:var(--g);right:var(--g);width:auto;bottom:3%}.sr-card{padding:16px}" +
  ".sr-wl,.sr-wr{left:50%;right:auto;font-size:16vw}" +
  ".sr-wl{top:calc(49.5% - " +
  PHONE_H +
  " / 2 - 13vw);transform:translate(-50%,-140%)}" +
  ".sr-wr{top:calc(49.5% + " +
  PHONE_H +
  " / 2 + 13vw);transform:translate(-50%,40%)}" +
  ".sr-words.sr-is .sr-wl,.sr-words.sr-is .sr-wr{transform:translate(-50%,-50%)}" +
  ".sr-words.sr-gone .sr-wl{transform:translate(-90%,-50%)}.sr-words.sr-gone .sr-wr{transform:translate(-10%,-50%)}" +
  ".sr-phone{height:calc(var(--h) * .5);width:calc(var(--h) * .269)}.sr-screen{font-size:calc(var(--h) * .0096)}" +
  ".sr-note,.sr-rule{display:none}.sr-picker{bottom:3.5%;white-space:nowrap}.sr-picker span{min-width:0}" +
  ".sr-one,.sr-two{grid-template-columns:minmax(0,1fr);gap:10vw;padding-top:calc(var(--u) * 9)}" +
  ".sr-big,.sr-two .sr-big{font-size:15vw}.sr-root .sr-low{display:none}" +
  ".sr-cluster{aspect-ratio:1}.sr-mini{width:34%}.sr-album{font-size:2vw}" +
  ".sr-form-phone{justify-self:center;width:66vw;aspect-ratio:.5}.sr-stack{height:90vw}" +
  ".sr-eject{display:none}.sr-pc1-static{display:block}" +
  "}" +
  "@media (prefers-reduced-motion:reduce){" +
  ".sr-root .sr-drop,.sr-root .sr-table,.sr-root .sr-headline,.sr-root .sr-card{animation:none!important;opacity:1}" +
  ".sr-root .sr-w,.sr-root .sr-film-bg,.sr-root [data-reveal],.sr-root .sr-code-grid i,.sr-root .sr-note{transition:none!important;filter:none!important}" +
  "}";
