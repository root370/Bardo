import { SacredSite } from "@/lib/types";

export default function RitualPillar({ site }: { site: SacredSite }) {
  return (
    <div className="pillar-content space-y-5">
      {/* Header */}
      <div className="pb-4 border-hairline-bottom">
        <div
          className="text-[9px] tracking-[0.2em] uppercase mb-1"
          style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
        >
          仪轨 · 日常仪轨
        </div>
        <div
          className="text-base leading-tight"
          style={{
            fontFamily: "Noto Serif SC, serif",
            color: "#F5F0E8",
            fontWeight: 700,
          }}
        >
          {site.ritual.primary_ritual}
        </div>
        {site.ritual.duration && (
          <div
            className="text-[10px] mt-1.5"
            style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
          >
            ◈ {site.ritual.duration}
          </div>
        )}
      </div>

      {/* Steps */}
      <div className="space-y-0">
        {site.ritual.steps.map((step, i) => (
          <div key={i} className="border-hairline-bottom pb-4 mb-4 last:border-none last:pb-0 last:mb-0">
            <div className="flex items-start gap-3">
              {/* Step number */}
              <div
                className="flex-shrink-0 w-5 h-5 flex items-center justify-center border text-[9px] mt-0.5"
                style={{
                  borderColor: "rgba(139,0,0,0.5)",
                  color: "#8B0000",
                  fontFamily: "JetBrains Mono, monospace",
                }}
              >
                {step.step}
              </div>
              <div className="flex-1">
                <div
                  className="text-xs font-medium mb-1.5"
                  style={{
                    color: "#F5F0E8",
                    fontFamily: "Noto Serif, serif",
                    fontWeight: 600,
                  }}
                >
                  {step.title}
                </div>
                <div
                  className="text-xs leading-[1.8]"
                  style={{
                    color: "#8a7d62",
                    fontFamily: "Noto Serif, Georgia, serif",
                  }}
                >
                  {step.description}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mantra + Offering */}
      <div className="grid grid-cols-1 gap-3">
        {site.ritual.mantra && (
          <div className="p-3" style={{ border: "1px solid rgba(228,155,15,0.12)" }}>
            <div
              className="text-[9px] tracking-[0.18em] uppercase mb-1.5"
              style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
            >
              咒语
            </div>
            <div
              className="text-sm leading-loose"
              style={{ fontFamily: "Tibetan Machine Uni, serif", color: "#E49B0F", opacity: 0.85 }}
            >
              {site.ritual.mantra}
            </div>
          </div>
        )}
        {site.ritual.offering && (
          <div>
            <div
              className="text-[9px] tracking-[0.18em] uppercase mb-1.5"
              style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
            >
              供品
            </div>
            <div
              className="text-[10px] leading-relaxed"
              style={{ color: "#8a7d62", fontFamily: "JetBrains Mono, monospace" }}
            >
              {site.ritual.offering}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
