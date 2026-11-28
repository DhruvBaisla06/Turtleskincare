"use client";

import { useEffect, useRef, useState } from "react";

export function TurtleCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion) return undefined;

    setEnabled(true);
    document.documentElement.classList.add("has-turtle-cursor");

    let x = -100;
    let y = -100;
    let raf = 0;
    let moveTimer = 0;

    const updatePos = () => {
      raf = 0;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(updatePos);

      setMoving(true);
      window.clearTimeout(moveTimer);
      moveTimer = window.setTimeout(() => setMoving(false), 120);

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, [role="button"], input, select, textarea, label')
      );
      setHovering(isInteractive);
    };

    const onPointerDown = () => setPressed(true);
    const onPointerUp = () => setPressed(false);
    const onPointerLeave = () => {
      x = -100;
      y = -100;
      if (!raf) raf = requestAnimationFrame(updatePos);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      document.documentElement.classList.remove("has-turtle-cursor");
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(moveTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none select-none will-change-transform"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    >
      <div
        className={`relative transition-transform duration-150 ease-out origin-top-left ${
          pressed ? "scale-90" : hovering ? "scale-110" : "scale-100"
        }`}
      >
        {/* Cute Peeking Turtle Mascot + Mint Cursor Arrow */}
        <svg
          width="42"
          height="46"
          viewBox="0 0 42 46"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
        >
          {/* Peeking Turtle behind/above the arrow */}
          <g
            className={`transition-transform duration-200 origin-[22px_16px] ${
              hovering
                ? "-translate-y-1 rotate-6"
                : moving
                ? "-rotate-3 translate-y-[-1px]"
                : "rotate-0"
            }`}
          >
            {/* Tiny shell edge */}
            <path
              d="M11 18C11 12.5 16 9 22 9C27.5 9 31.5 13 31.5 18"
              fill="#355E52"
              stroke="#1C2E26"
              strokeWidth="1.6"
            />
            {/* Turtle head */}
            <ellipse
              cx="23"
              cy="12.5"
              rx="8.5"
              ry="7.5"
              fill="#A8D18D"
              stroke="#1C2E26"
              strokeWidth="1.6"
            />
            {/* Highlight */}
            <ellipse
              cx="19.5"
              cy="8.5"
              rx="2.6"
              ry="1.3"
              transform="rotate(-22 19.5 8.5)"
              fill="#D9F0C7"
              opacity="0.75"
            />
            {/* Eyes */}
            <circle cx="19.8" cy="12" r="1.7" fill="#1C2E26" />
            <circle cx="19.3" cy="11.4" r="0.55" fill="#FFFFFF" />
            <circle cx="27.2" cy="11.8" r="1.7" fill="#1C2E26" />
            <circle cx="26.7" cy="11.2" r="0.55" fill="#FFFFFF" />
            {/* Rosy cheeks */}
            <ellipse cx="17.2" cy="14.2" rx="1.6" ry="0.95" fill="#F29B7E" opacity="0.85" />
            <ellipse cx="29.3" cy="14" rx="1.5" ry="0.9" fill="#F29B7E" opacity="0.85" />
            {/* Cute smile */}
            <path
              d="M21.8 14.3C22.8 15.3 24.4 15.3 25.3 14.2"
              stroke="#1C2E26"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>

          {/* Crisp Mint-Green Cursor Pointer (Tip at 2,2) */}
          <path
            d="M3 3L3 33L11.2 25.5L16.8 36.5C17.4 37.7 18.8 38.2 20 37.6L22.5 36.4C23.7 35.8 24.2 34.4 23.6 33.2L18 22.3L28.5 21.5L3 3Z"
            fill="url(#turtle-cursor-grad)"
            stroke="#1C2E26"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Inner glossy highlight */}
          <path
            d="M5.5 7.5L5.5 27L11.5 21.5L17.5 19.5L5.5 7.5Z"
            fill="#E7F6EA"
            opacity="0.7"
          />
          {/* Tiny sparkle on hover */}
          {hovering && (
            <path
              d="M35 19L36 22L39 23L36 24L35 27L34 24L31 23L34 22L35 19Z"
              fill="#F5C451"
            />
          )}
          <defs>
            <linearGradient
              id="turtle-cursor-grad"
              x1="3"
              y1="3"
              x2="25"
              y2="37"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#D9EFE0" />
              <stop offset="55%" stopColor="#9BC4AA" />
              <stop offset="100%" stopColor="#5D876E" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
