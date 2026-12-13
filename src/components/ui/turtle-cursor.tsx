"use client";

import { useEffect, useRef, useState } from "react";

export function TurtleCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [moving, setMoving] = useState(false);
  const [hiddenForTyping, setHiddenForTyping] = useState(false);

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
      const isTypingTarget = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]')
      );
      setHiddenForTyping(isTypingTarget);

      if (isTypingTarget) {
        document.documentElement.classList.remove("has-turtle-cursor");
        setHovering(false);
      } else {
        document.documentElement.classList.add("has-turtle-cursor");
        const isInteractive = Boolean(
          target?.closest('a, button, [role="button"], label')
        );
        setHovering(isInteractive);
      }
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
        className={`-translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out ${
          hiddenForTyping
            ? "opacity-0 scale-50"
            : pressed
            ? "opacity-100 scale-90"
            : hovering
            ? "opacity-100 scale-115 -rotate-6"
            : moving
            ? "opacity-100 scale-105 rotate-3"
            : "opacity-100 scale-100"
        }`}
      >
        {/* Golden-Yellow Turtle Cursor matching Intro Mascot */}
        <svg
          width="44"
          height="36"
          viewBox="0 0 120 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_3px_8px_rgba(84,22,40,0.38)]"
        >
          {/* Shell Dome */}
          <path
            d="M21 53C22 30 39 17 59 19C75 20.5 85 31 85 43C85 48 79 52 70 55C55 60 36 60 24 56C21.5 55 21 54 21 53Z"
            fill="#F6B900"
          />
          {/* Body, Tail, Legs & Head (eye cut out with evenodd) */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M104 16C113 17 119 25 118 35C117 45 109 51 100 50C96 49.5 93 48 91 50C88 53 87 57 88 63C89 72 84 80 76 80C69 80 65 74 66 67C67 62 64 60 58 61C48 63 40 65 37 72C35 78 30 83 23 82C16 81 13 74 16 67C18 62 17 59 13 57C8 54 6 48 9 44C12 41 16 42 20 46C26 52 38 56 54 55C70 54 83 47 87 38C89 33 88 27 91 22C94 17 99 15.5 104 16ZM106 27C103.5 27 101.5 29 101.5 31.5C101.5 34 103.5 36 106 36C108.5 36 110.5 34 110.5 31.5C110.5 29 108.5 27 106 27Z"
            fill="#F6B900"
          />
        </svg>
      </div>
    </div>
  );
}
