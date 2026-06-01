import { SacredSite } from "@/lib/types";

export default function TimelinePillar({ site }: { site: SacredSite }) {
  return (
    <div className="pillar-content">
      {/* Header */}
      <div className="pb-4 border-hairline-bottom mb-5">
        <div
          className="text-[9px] tracking-[0.2em] uppercase mb-1"
          style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
        >
          历史 · 历史脉络
        </div>
        <div
          className="text-base leading-tight"
          style={{
            fontFamily: "Noto Serif SC, serif",
            color: "#F5F0E8",
            fontWeight: 700,
          }}
        >
          历史年表
        </div>
      </div>

      {/* Timeline items */}
      <div className="relative">
        {/* Vertical rail */}
        <div
          className="absolute top-0 bottom-0"
          style={{
            left: "52px",
            width: "1px",
            background: "linear-gradient(to bottom, rgba(228,155,15,0.05), rgba(228,155,15,0.3), rgba(228,155,15,0.05))",
          }}
        />

        <div className="space-y-0">
          {site.timeline.map((event, i) => (
            <div key={i} className="flex gap-0 pb-5 mb-0 last:pb-0">
              {/* Year column */}
              <div className="flex-shrink-0 w-[52px] pt-0.5">
                <div
                  className="text-[9px] text-right pr-3 leading-none"
                  style={{
                    color: event.significance === "primary" ? "#E49B0F" : "#4a4a4a",
                    fontFamily: "JetBrains Mono, monospace",
                  }}
                >
                  {event.year}
                  {event.era && (
                    <span style={{ fontSize: "7px", opacity: 0.7 }}> {event.era}</span>
                  )}
                </div>
              </div>

              {/* Node */}
              <div className="flex-shrink-0 relative" style={{ width: "16px" }}>
                <div
                  className="absolute top-[3px] left-0 w-[7px] h-[7px]"
                  style={{
                    border: `1px solid ${event.significance === "primary" ? "#E49B0F" : "#333"}`,
                    background: event.significance === "primary" ? "rgba(228,155,15,0.15)" : "transparent",
                    transform: "rotate(45deg)",
                  }}
                />
              </div>

              {/* Event text */}
              <div className="flex-1 pl-3">
                <div
                  className="text-[11px] leading-[1.7]"
                  style={{
                    color: event.significance === "primary" ? "#D3C4A5" : "#4a4a4a",
                    fontFamily: "Noto Serif, Georgia, serif",
                  }}
                >
                  {event.event}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
