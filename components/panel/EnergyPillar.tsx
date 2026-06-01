import { SacredSite } from "@/lib/types";

export default function EnergyPillar({ site }: { site: SacredSite }) {
  return (
    <div className="pillar-content space-y-5">
      {/* Header */}
      <div className="pb-4 border-hairline-bottom">
        <div
          className="text-[9px] tracking-[0.2em] uppercase mb-1"
          style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
        >
          能量 · 饮食能量
        </div>
        <div
          className="text-base leading-tight"
          style={{
            fontFamily: "Noto Serif SC, serif",
            color: "#F5F0E8",
            fontWeight: 700,
          }}
        >
          {site.energy.staple}
        </div>
      </div>

      {/* Altitude note */}
      <div
        className="text-[10px] leading-[1.7] p-3"
        style={{
          color: "#8a7d62",
          fontFamily: "JetBrains Mono, monospace",
          border: "1px solid rgba(139,0,0,0.15)",
          borderLeft: "2px solid rgba(139,0,0,0.5)",
        }}
      >
        <span style={{ color: "#8B0000" }}>ALT {site.altitude} · </span>
        {site.energy.altitude_note}
      </div>

      {/* Food items grid */}
      <div className="space-y-0">
        {site.energy.items.map((item, i) => (
          <div
            key={i}
            className="border-hairline-bottom pb-4 mb-4 last:border-none last:pb-0 last:mb-0"
          >
            {/* Name row */}
            <div className="flex items-baseline gap-3 mb-2">
              <span
                className="text-[9px] flex-shrink-0"
                style={{ color: "#8B0000", fontFamily: "JetBrains Mono, monospace" }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span
                  className="text-base"
                  style={{ fontFamily: "Tibetan Machine Uni, serif", color: "#E49B0F" }}
                >
                  {item.name.tibetan}
                </span>
                <span
                  className="text-sm"
                  style={{ fontFamily: "Noto Serif SC, serif", color: "#D3C4A5" }}
                >
                  {item.name.chinese}
                </span>
                <span
                  className="text-[9px] tracking-wider uppercase"
                  style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
                >
                  {item.name.english}
                </span>
              </div>
            </div>

            {/* Purpose + Property */}
            <div className="pl-6 space-y-1">
              <div
                className="text-[10px]"
                style={{ color: "#F5F0E8", fontFamily: "JetBrains Mono, monospace" }}
              >
                ◈ {item.purpose}
              </div>
              <div
                className="text-[10px] leading-[1.7]"
                style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
              >
                {item.property}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
