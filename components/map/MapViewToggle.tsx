"use client";

import { motion } from "framer-motion";

export type MapView = "2d" | "3d" | "maplibre" | "localdem" | "chinese" | "qinggreen-terrain" | "relief-scroll";

interface MapViewToggleProps {
  view: MapView;
  onToggle: (view: MapView) => void;
}

const VIEW_OPTIONS: Array<{
  value: MapView;
  label: string;
  ariaLabel: string;
}> = [
  { value: "2d", label: "2D 地图", ariaLabel: "切换到 2D 地图视图" },
  { value: "3d", label: "3D 地形", ariaLabel: "切换到 3D 地形视图" },
  { value: "maplibre", label: "卷轴地图", ariaLabel: "切换到卷轴地图视图" },
  { value: "localdem", label: "藏区 DEM", ariaLabel: "切换到本地 DEM 视图" },
  { value: "chinese", label: "青绿山水", ariaLabel: "切换到青绿山水视图" },
  { value: "qinggreen-terrain", label: "真实高程", ariaLabel: "切换到真实 3D 高程画卷视图" },
  { value: "relief-scroll", label: "浮雕画卷", ariaLabel: "切换到浮雕画卷视图" },
];

export default function MapViewToggle({ view, onToggle }: MapViewToggleProps) {
  return (
    <motion.div
      className="absolute top-[60px] right-5 z-[400] flex items-center gap-1 p-1 rounded-md"
      style={{
        background: "oklch(8% 0.008 45 / 0.94)",
        border: "1px solid var(--color-bardo-gold-faint)",
        backdropFilter: "blur(12px)",
      }}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
    >
      {VIEW_OPTIONS.map((option) => {
        const isActive = view === option.value;
        return (
          <button
            key={option.value}
            onClick={() => onToggle(option.value)}
            className="px-3 py-1.5 rounded transition-all"
            style={{
              background: isActive ? "var(--color-bardo-gold-faint)" : "transparent",
              color: isActive ? "var(--color-bardo-gold)" : "var(--color-bardo-grey)",
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontWeight: isActive ? 600 : 400,
            }}
            aria-label={option.ariaLabel}
            aria-pressed={isActive}
          >
            {option.label}
          </button>
        );
      })}
    </motion.div>
  );
}
