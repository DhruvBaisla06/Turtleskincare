"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

export function IntroLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] bg-[#FCF7EC] flex flex-col items-center justify-center px-6 overflow-hidden"
        >
          {/* Soft ambient warm glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 0.65, scale: 1.1 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#EED7A1] blur-3xl pointer-events-none"
          />

          {/* Animated Turtle Skincare Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-64 h-28 sm:w-80 sm:h-36"
            >
              <Image
                src="/images/turtle-intro-logo.png"
                alt="Turtle Skincare"
                fill
                priority
                className="object-contain mix-blend-multiply"
              />
            </motion.div>

            {/* Sliding Turtle Track (replaces loading bar) */}
            <div className="relative mt-4 w-60 sm:w-72 h-20 overflow-hidden flex items-center">
              <div className="absolute bottom-2 left-0 right-0 h-px border-b border-dashed border-[#D99E1E]/45" />
              <motion.div
                initial={{ x: -96 }}
                animate={{
                  x: 288,
                  y: [0, -4, 0, -3, 0],
                  rotate: [0, -3, 2, -2, 0],
                }}
                transition={{
                  x: { duration: 1.95, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 1.95, repeat: Infinity, ease: "easeInOut" },
                  rotate: { duration: 1.95, repeat: Infinity, ease: "easeInOut" },
                }}
                className="relative w-24 h-16 sm:w-28 sm:h-20 shrink-0 will-change-transform"
              >
                <Image
                  src="/images/turtle-loader-icon.png"
                  alt="Turtle sliding"
                  fill
                  priority
                  className="object-contain mix-blend-multiply"
                />
              </motion.div>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="mt-2.5 text-[10px] font-mono uppercase tracking-[0.26em] text-[#541628]"
            >
              Skin, Considered.
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
