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
        className={`-translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ease-out ${
          pressed
            ? "scale-90"
            : hovering
            ? "scale-115 -rotate-6"
            : moving
            ? "scale-105 rotate-3"
            : "scale-100"
        }`}
      >
        {/* Only Cute Green Turtle Mascot (no arrow) */}
        <svg
          width="40"
          height="40"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
        >
          {/* Tail */}
          <path
            d="M11 32L6.5 34L11 35.5"
            fill="#8BBF72"
            stroke="#1C2E26"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Back leg */}
          <ellipse
            cx="15"
            cy="36.5"
            rx="4"
            ry="3.2"
            fill="#8BBF72"
            stroke="#1C2E26"
            strokeWidth="1.8"
          />

          {/* Dark-teal Turtle Shell */}
          <path
            d="M10 31C10 21 16.5 16 23.5 16C30 16 34.5 21.5 34.5 31C34.5 34 31 35.5 22.5 35.5C14 35.5 10 34 10 31Z"
            fill="#2E584D"
            stroke="#1C2E26"
            strokeWidth="1.9"
          />
          {/* Shell pattern lines */}
          <path
            d="M17.5 18.5L19.5 24.5L13 28M23.5 16.5V23.5M19.5 24.5L26.5 24.5L31.5 28"
            stroke="#1C2E26"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.65"
          />
          {/* Cream shell rim */}
          <path
            d="M10.5 31.2C14.5 33.8 29.5 33.8 34 31"
            stroke="#F4E5C2"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Cream belly */}
          <ellipse
            cx="24.5"
            cy="32.5"
            rx="7"
            ry="5"
            fill="#F4E5C2"
            stroke="#1C2E26"
            strokeWidth="1.7"
          />

          {/* Front legs */}
          <ellipse
            cx="21"
            cy="37"
            rx="3.6"
            ry="3"
            fill="#A8D18D"
            stroke="#1C2E26"
            strokeWidth="1.8"
          />
          <ellipse
            cx="30.5"
            cy="36.5"
            rx="3.6"
            ry="3"
            fill="#A8D18D"
            stroke="#1C2E26"
            strokeWidth="1.8"
          />

          {/* Cute Turtle Head */}
          <ellipse
            cx="31.5"
            cy="19"
            rx="9.5"
            ry="8.5"
            fill="#A8D18D"
            stroke="#1C2E26"
            strokeWidth="1.9"
          />
          {/* Glossy highlight */}
          <ellipse
            cx="27.5"
            cy="14.2"
            rx="3"
            ry="1.4"
            transform="rotate(-24 27.5 14.2)"
            fill="#D9F0C7"
            opacity="0.8"
          />

          {/* Big expressive eyes */}
          <circle cx="28.2" cy="18.2" r="2" fill="#1C2E26" />
          <circle cx="27.6" cy="17.5" r="0.65" fill="#FFFFFF" />
          <circle cx="36" cy="18" r="2" fill="#1C2E26" />
          <circle cx="35.4" cy="17.3" r="0.65" fill="#FFFFFF" />

          {/* Rosy cheeks */}
          <ellipse cx="25.2" cy="20.8" rx="1.8" ry="1" fill="#F29B7E" opacity="0.85" />
          <ellipse cx="38" cy="20.6" rx="1.7" ry="1" fill="#F29B7E" opacity="0.85" />

          {/* Happy smile */}
          <path
            d="M30.5 20.8C31.7 22 33.5 22 34.6 20.7"
            stroke="#1C2E26"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Tiny golden sparkle on hover */}
          {hovering && (
            <path
              d="M41 8L42 10.8L44.8 11.8L42 12.8L41 15.6L40 12.8L37.2 11.8L40 10.8L41 8Z"
              fill="#F5C451"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
