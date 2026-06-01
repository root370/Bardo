import { SacredSite } from "@/lib/types";
import VajraIcon from "@/components/svg/VajraIcon";

export default function MythPillar({ site }: { site: SacredSite }) {
  return (
    <div className="pillar-content space-y-0">
      {/* Header glyph row */}
      <div className="flex items-center gap-3 pb-4 border-hairline-bottom mb-5">
        <VajraIcon size={16} color="#8B0000" />
        <div>
          <div
            className="text-[9px] tracking-[0.2em] uppercase"
            style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
          >
            神山 · 神山体系
          </div>
          <div
            className="text-base leading-tight mt-0.5"
            style={{
              fontFamily: "Noto Serif SC, serif",
              color: "#F5F0E8",
              fontWeight: 700,
            }}
          >
            {site.myth.archetype}
          </div>
        </div>
      </div>

      {/* Sacred title */}
      <div className="mb-5">
        <div
          className="text-xs tracking-[0.1em] mb-1"
          style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
        >
          神圣称号
        </div>
        <div
          className="text-xl leading-none"
          style={{
            fontFamily: "Tibetan Machine Uni, serif",
            color: "#E49B0F",
          }}
        >
          {site.myth.sacred_title}
        </div>
      </div>

      {/* Main body */}
      <div
        className="text-sm leading-[1.85] mb-6 whitespace-pre-line"
        style={{
          fontFamily: "Noto Serif, Georgia, serif",
          color: "#D3C4A5",
          letterSpacing: "0.01em",
        }}
      >
        {site.myth.body}
      </div>

      {/* Mountain companion */}
      {site.myth.mountain && (
        <div className="border-hairline p-3 mb-4" style={{ borderColor: "rgba(228,155,15,0.12)" }}>
          <div
            className="text-[9px] tracking-[0.18em] uppercase mb-1.5"
            style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
          >
            守护峰
          </div>
          <div
            className="text-xs leading-relaxed"
            style={{ color: "#8a7d62", fontFamily: "JetBrains Mono, monospace" }}
          >
            {site.myth.mountain}
          </div>
        </div>
      )}

      {/* Mantra */}
      {site.myth.mantra && (
        <div className="pt-4 border-hairline-top">
          <div
            className="text-[9px] tracking-[0.18em] uppercase mb-2"
            style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
          >
            根本咒
          </div>
          <div
            className="text-base leading-loose tracking-wide"
            style={{
              fontFamily: "Tibetan Machine Uni, serif",
              color: "#E49B0F",
              opacity: 0.8,
            }}
          >
            {site.myth.mantra}
          </div>
        </div>
      )}
    </div>
  );
}
