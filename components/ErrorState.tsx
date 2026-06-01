"use client";

import { motion } from "framer-motion";
import LotusIcon from "@/components/svg/LotusIcon";

interface ErrorStateProps {
  title: string;
  message?: string;
  onRetry?: () => void;
}

export default function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{ background: "var(--color-bardo-void)" }}
    >
      <motion.div
        className="text-center max-w-md px-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.165, 0.84, 0.44, 1] }}
      >
        <motion.div
          className="mb-6 flex justify-center opacity-40"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <LotusIcon size={40} color="var(--color-bardo-cinnabar)" />
        </motion.div>

        <div
          className="text-sm mb-3"
          style={{
            color: "var(--color-bardo-cinnabar)",
            fontFamily: "var(--font-serif)",
            fontWeight: 600
          }}
        >
          {title}
        </div>

        {message && (
          <div
            className="text-[10px] tracking-[0.15em] mb-6"
            style={{
              color: "var(--color-bardo-grey)",
              fontFamily: "var(--font-mono)",
              lineHeight: 1.6
            }}
          >
            {message}
          </div>
        )}

        {onRetry && (
          <motion.button
            onClick={onRetry}
            className="px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase"
            style={{
              background: "var(--color-bardo-surface)",
              border: "1px solid var(--color-bardo-gold-faint)",
              color: "var(--color-bardo-gold)",
              fontFamily: "var(--font-mono)",
              cursor: "pointer"
            }}
            whileHover={{
              background: "var(--color-bardo-gold-faint)",
              borderColor: "var(--color-bardo-gold)"
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            重试
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
