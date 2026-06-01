"use client";

import { motion } from "framer-motion";
import LotusIcon from "@/components/svg/LotusIcon";

interface LoadingStateProps {
  message?: string;
  error?: boolean;
}

export default function LoadingState({
  message = "载入中…",
  error = false
}: LoadingStateProps) {
  return (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{ background: "var(--color-bardo-void)" }}
    >
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.165, 0.84, 0.44, 1] }}
      >
        <motion.div
          className="mb-6 flex justify-center"
          animate={error ? {} : {
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <LotusIcon
            size={40}
            color={error ? "var(--color-bardo-cinnabar)" : "var(--color-bardo-gold)"}
          />
        </motion.div>

        <motion.div
          className="text-[10px] tracking-[0.3em] uppercase"
          style={{
            color: error ? "var(--color-bardo-cinnabar)" : "var(--color-bardo-grey)",
            fontFamily: "var(--font-mono)"
          }}
          animate={error ? {} : { opacity: [0.4, 0.8, 0.4] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {message}
        </motion.div>
      </motion.div>
    </div>
  );
}
