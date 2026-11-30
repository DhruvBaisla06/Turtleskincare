"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function IntroLoader() {
  const [visible, setVisible] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Safety fallback in case autoplay is blocked or video takes too long
    const fallbackTimer = setTimeout(() => {
      setVisible(false);
    }, 8000);

    // Ensure playback starts smoothly
    videoRef.current?.play().catch(() => {
      setVisible(false);
    });

    return () => clearTimeout(fallbackTimer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] bg-[#FAF7F2] flex items-center justify-center overflow-hidden"
        >
          <video
            ref={videoRef}
            src="/videos/intro.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => setVisible(false)}
            onError={() => setVisible(false)}
            className="w-full h-full object-cover"
          />

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-6 right-6 z-10 px-4 py-2 rounded-full bg-[#3A2E27]/75 backdrop-blur-md text-[#FAF7F2] text-[11px] uppercase tracking-[0.18em] hover:bg-[#3A2E27] transition-colors cursor-pointer"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
