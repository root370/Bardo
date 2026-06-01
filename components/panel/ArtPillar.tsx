import { SacredSite } from "@/lib/types";
import DharmaWheel from "@/components/svg/DharmaWheel";

export default function ArtPillar({ site }: { site: SacredSite }) {
  return (
    <div className="pillar-content space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-hairline-bottom">
        <DharmaWheel size={16} color="#8B0000" />
        <div>
          <div
            className="text-[9px] tracking-[0.2em] uppercase"
            style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
          >
            艺术 · 艺术流派
          </div>
          <div
            className="text-base leading-tight mt-0.5"
            style={{
              fontFamily: "Noto Serif SC, serif",
              color: "#F5F0E8",
              fontWeight: 700,
            }}
          >
            {site.art.school}
          </div>
        </div>
      </div>

      {/* School + Period row */}
      <div className="grid grid-cols-2 gap-0 border-hairline-gold" style={{ borderColor: "rgba(228,155,15,0.12)" }}>
        <div className="p-3 border-r" style={{ borderColor: "rgba(228,155,15,0.12)" }}>
          <div
            className="text-[9px] tracking-[0.15em] uppercase mb-1"
            style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
          >
            流派
          </div>
          <div
            className="text-xs leading-snug"
            style={{ color: "#D3C4A5", fontFamily: "JetBrains Mono, monospace" }}
          >
            {site.art.school}
          </div>
        </div>
        <div className="p-3">
          <div
            className="text-[9px] tracking-[0.15em] uppercase mb-1"
            style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
          >
            年代
          </div>
          <div
            className="text-xs leading-snug"
            style={{ color: "#D3C4A5", fontFamily: "JetBrains Mono, monospace" }}
          >
            {site.art.period}
          </div>
        </div>
      </div>

      {/* Body */}
      <div
        className="text-sm leading-[1.85] whitespace-pre-line"
        style={{
          fontFamily: "Noto Serif, Georgia, serif",
          color: "#D3C4A5",
        }}
      >
        {site.art.body}
      </div>

      {/* Techniques */}
      <div>
        <div
          className="text-[9px] tracking-[0.18em] uppercase mb-2"
          style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
        >
          技法
        </div>
        <div className="space-y-1">
          {site.art.techniques.map((t, i) => (
            <div key={i} className="flex items-start gap-2">
              <span style={{ color: "#8B0000", fontFamily: "JetBrains Mono, monospace", fontSize: "9px" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className="text-xs leading-relaxed"
                style={{ color: "#8a7d62", fontFamily: "JetBrains Mono, monospace" }}
              >
                {t}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Motifs */}
      <div>
        <div
          className="text-[9px] tracking-[0.18em] uppercase mb-2"
          style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
        >
          图像母题
        </div>
        <div className="flex flex-wrap gap-1.5">
          {site.art.motifs.map((m, i) => (
            <span
              key={i}
              className="px-2 py-0.5 text-[9px] tracking-wider"
              style={{
                border: "1px solid rgba(228,155,15,0.2)",
                color: "#E49B0F",
                fontFamily: "JetBrains Mono, monospace",
                letterSpacing: "0.08em",
              }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
