"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SacredSite, ArtifactDossier } from "@/lib/types";
import EndlessKnot from "@/components/svg/EndlessKnot";
import LotusIcon from "@/components/svg/LotusIcon";
import MythPillar from "./MythPillar";
import ArtPillar from "./ArtPillar";
import RitualPillar from "./RitualPillar";
import EnergyPillar from "./EnergyPillar";
import TimelinePillar from "./TimelinePillar";
import CinematicIndex from "./CinematicIndex";
import ArtifactModal from "@/components/modal/ArtifactModal";

type PillarKey = "myth" | "art" | "ritual" | "energy" | "timeline";

const PILLARS: { key: PillarKey; cn: string; color: string }[] = [
  { key: "myth",     cn: "神山",   color: "var(--color-bardo-cinnabar)" },
  { key: "art",      cn: "艺术",   color: "var(--color-flag-blue)" },
  { key: "ritual",   cn: "仪轨",   color: "var(--color-flag-green)" },
  { key: "energy",   cn: "能量",   color: "var(--color-bardo-gold-dim)" },
  { key: "timeline", cn: "历史",   color: "var(--color-bardo-grey)" },
];

interface DecodingPanelProps {
  site: SacredSite;
  isOpen: boolean;
  onClose: () => void;
}

export default function DecodingPanel({ site, isOpen, onClose }: DecodingPanelProps) {
  const [activePillar, setActivePillar] = useState<PillarKey>("myth");
  const [activeArtifact, setActiveArtifact] = useState<ArtifactDossier | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll to top on pillar change
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activePillar]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const currentIndex = PILLARS.findIndex(p => p.key === activePillar);
        const nextIndex = e.key === "ArrowLeft"
          ? (currentIndex - 1 + PILLARS.length) % PILLARS.length
          : (currentIndex + 1) % PILLARS.length;
        setActivePillar(PILLARS[nextIndex].key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activePillar, onClose]);

  const pillarComponents: Record<PillarKey, React.ReactNode> = {
    myth: <MythPillar site={site} />,
    art: <ArtPillar site={site} />,
    ritual: <RitualPillar site={site} />,
    energy: <EnergyPillar site={site} />,
    timeline: <TimelinePillar site={site} />,
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-[490]"
            style={{ background: "oklch(0% 0 0 / 0.4)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Slide-out panel */}
      <motion.div
        className="decoding-panel fixed top-0 right-0 h-full z-[500] flex flex-col"
        style={{
          width: "min(62%, 800px)",
          background: "var(--color-bardo-obsidian)",
          borderLeft: "1px solid var(--color-bardo-gold-faint)",
          boxShadow: "-8px 0 40px oklch(0% 0 0 / 0.6), -1px 0 0 var(--color-bardo-gold-faint)",
        }}
        initial={{ x: "100%" }}
        animate={{ x: isOpen ? 0 : "100%" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* ── Background Endless Knot ─────────────────── */}
        <div className="panel-watermark">
          <EndlessKnot size={560} color="var(--color-bardo-gold)" opacity={0.022} />
        </div>

        {/* ── Panel Header ────────────────────────────── */}
        <motion.div
          className="flex-shrink-0 flex items-stretch z-10 relative"
          style={{ borderBottom: "1px solid oklch(100% 0 0 / 0.05)", height: "48px" }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          {/* Site name triple-language */}
          <div className="flex-1 flex items-center px-5 gap-3">
            <LotusIcon size={14} color="var(--color-bardo-gold)" active />
            <div className="flex items-baseline gap-2">
              <span
                style={{
                  fontFamily: "var(--font-tibetan)",
                  fontSize: "13px",
                  color: "var(--color-bardo-gold)",
                  lineHeight: 1,
                }}
              >
                {site.name.tibetan}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "13px",
                  color: "var(--color-bardo-white)",
                  fontWeight: 700,
                }}
              >
                {site.name.chinese}
              </span>
            </div>
          </div>

          {/* Altitude + coordinates */}
          <div
            className="flex items-center gap-4 px-5"
            style={{ borderLeft: "1px solid oklch(100% 0 0 / 0.05)" }}
          >
            <div className="text-right">
              <div
                className="text-[7px] tracking-[0.2em]"
                style={{ color: "var(--color-bardo-grey-dark)", fontFamily: "var(--font-mono)" }}
              >
                海拔
              </div>
              <div
                className="text-[10px]"
                style={{ color: "var(--color-bardo-cinnabar)", fontFamily: "var(--font-mono)", letterSpacing: "0.04em" }}
              >
                {site.altitude}
              </div>
            </div>
            <div className="text-right">
              <div
                className="text-[7px] tracking-[0.2em]"
                style={{ color: "var(--color-bardo-grey-dark)", fontFamily: "var(--font-mono)" }}
              >
                坐标
              </div>
              <div
                className="text-[9px] coord-blink"
                style={{ color: "var(--color-bardo-grey)", fontFamily: "var(--font-mono)" }}
              >
                {site.coordinates_display}
              </div>
            </div>
            {/* Close button */}
            <motion.button
              onClick={onClose}
              className="ml-2"
              style={{
                color: "var(--color-bardo-grey)",
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                lineHeight: 1,
                padding: "4px 6px",
                border: "1px solid oklch(100% 0 0 / 0.06)",
                letterSpacing: "0.05em",
              }}
              whileHover={{
                color: "var(--color-bardo-parchment)",
                borderColor: "var(--color-bardo-gold-faint)"
              }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
              aria-label="关闭面板 (ESC)"
            >
              ESC
            </motion.button>
          </div>
        </motion.div>

        {/* ── Subtitle ────────────────────────────────── */}
        <motion.div
          className="flex-shrink-0 px-5 py-2.5 z-10 relative"
          style={{ borderBottom: "1px solid oklch(100% 0 0 / 0.03)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <div
            className="text-[9px] tracking-[0.08em] italic"
            style={{
              color: "var(--color-bardo-grey)",
              fontFamily: "Noto Serif, Georgia, serif",
              fontStyle: "italic",
              lineHeight: 1.6,
            }}
          >
            {site.subtitle}
          </div>
        </motion.div>

        {/* ── 5 Sacred Pillars Navigation ─────────────── */}
        <div
          className="flex-shrink-0 flex z-10 relative"
          style={{ borderBottom: "1px solid oklch(100% 0 0 / 0.05)" }}
        >
          {PILLARS.map((pillar, index) => {
            const isActive = activePillar === pillar.key;
            return (
              <motion.button
                key={pillar.key}
                onClick={() => setActivePillar(pillar.key)}
                className="pillar-tab flex-1 flex flex-col items-center justify-center py-3 relative"
                style={{
                  background: isActive ? "var(--color-bardo-gold-faint)" : "transparent",
                  borderRight: "1px solid oklch(100% 0 0 / 0.04)",
                  cursor: "pointer",
                }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 + index * 0.05 }}
                whileHover={{
                  background: isActive ? "var(--color-bardo-gold-faint)" : "oklch(100% 0 0 / 0.025)"
                }}
                whileTap={{ scale: 0.97 }}
                aria-label={`切换到${pillar.cn}标签`}
                aria-selected={isActive}
                role="tab"
              >
                {/* Active indicator */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-[2px]"
                      style={{ background: pillar.color, boxShadow: `0 0 8px ${pillar.color}` }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      exit={{ scaleX: 0 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </AnimatePresence>
                <span
                  className="pillar-tab-cn text-[11px]"
                  style={{
                    fontFamily: "var(--font-serif)",
                    color: isActive ? pillar.color : "var(--color-bardo-grey)",
                    transition: "color 0.2s",
                    fontWeight: isActive ? 600 : 400,
                  }}
                >
                  {pillar.cn}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* ── Scrollable Content ───────────────────────── */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto relative z-10"
          style={{ scrollbarWidth: "thin", scrollbarColor: "var(--color-bardo-gold-faint) transparent" }}
        >
          {/* Pillar content */}
          <motion.div
            className="px-6 py-6"
            key={activePillar}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.165, 0.84, 0.44, 1] }}
          >
            {pillarComponents[activePillar]}
          </motion.div>

          {/* Cinematic Index (always visible below pillar) */}
          <motion.div
            className="px-6 pb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <CinematicIndex site={site} />
          </motion.div>

          {/* ── Archive Artifacts / Commercial Probes ── */}
          {site.artifacts.length > 0 && (
            <motion.div
              className="px-6 pb-8"
              style={{ borderTop: "1px solid var(--color-bardo-gold-faint)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <div className="pt-6 mb-4">
                <div
                  className="text-[9px] tracking-[0.25em] uppercase mb-1"
                  style={{ color: "var(--color-bardo-grey)", fontFamily: "var(--font-mono)" }}
                >
                  圣物档案
                </div>
                <div
                  className="text-[8px]"
                  style={{ color: "var(--color-bardo-grey-dark)", fontFamily: "var(--font-mono)" }}
                >
                  限量档案 · 探索资质
                </div>
              </div>

              <div className="space-y-3">
                {site.artifacts.map((artifact, index) => (
                  <motion.button
                    key={artifact.id}
                    onClick={() => setActiveArtifact(artifact)}
                    className="w-full text-left group"
                    style={{
                      border: "1px solid var(--color-bardo-gold-faint)",
                      background: "oklch(68% 0.15 75 / 0.02)",
                    }}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                    whileHover={{
                      borderColor: "var(--color-bardo-gold-glow)",
                      background: "var(--color-bardo-gold-faint)"
                    }}
                    whileTap={{ scale: 0.98 }}
                    aria-label={`查看圣物: ${artifact.name.chinese}`}
                  >
                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="text-[7px] tracking-[0.15em] px-1.5 py-0.5 flex-shrink-0"
                            style={{
                              border: "1px solid var(--color-bardo-gold-glow)",
                              color: "var(--color-bardo-gold)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            {artifact.code}
                          </span>
                          <span
                            className="text-[9px] truncate"
                            style={{
                              color: "var(--color-bardo-parchment)",
                              fontFamily: "var(--font-serif)",
                            }}
                          >
                            {artifact.name.chinese}
                          </span>
                        </div>
                        <div
                          className="text-[8px] truncate"
                          style={{
                            color: "var(--color-bardo-grey)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {artifact.tagline}
                        </div>
                      </div>
                      <motion.div
                        className="flex-shrink-0 ml-3 text-[10px]"
                        style={{ color: "var(--color-bardo-gold)", fontFamily: "var(--font-mono)" }}
                        initial={{ opacity: 0.3 }}
                        whileHover={{ opacity: 1, x: 4 }}
                        transition={{ duration: 0.2 }}
                      >
                        →
                      </motion.div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Artifact modal */}
      <ArtifactModal
        artifact={activeArtifact}
        onClose={() => setActiveArtifact(null)}
      />
    </>
  );
}
