import { SacredSite } from "@/lib/types";

const TYPE_LABELS: Record<string, string> = {
  documentary: "纪录",
  fiction: "剧情",
  experimental: "实验",
};

const TYPE_COLORS: Record<string, string> = {
  documentary: "#1B4F8A",
  fiction: "#8B0000",
  experimental: "#2D5A27",
};

export default function CinematicIndex({ site }: { site: SacredSite }) {
  if (!site.cinema.length) return null;

  return (
    <div className="mt-6 pt-5 border-hairline-top">
      <div
        className="text-[9px] tracking-[0.2em] uppercase mb-4"
        style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
      >
        影像索引
      </div>

      <div className="space-y-4">
        {site.cinema.map((film, i) => (
          <div key={i} className="border-hairline-bottom pb-4 last:border-none last:pb-0">
            <div className="flex items-start gap-2 mb-1.5">
              {/* Type badge */}
              <span
                className="flex-shrink-0 text-[7px] tracking-[0.15em] px-1.5 py-0.5 mt-0.5"
                style={{
                  color: TYPE_COLORS[film.type] ?? "#4a4a4a",
                  border: `1px solid ${TYPE_COLORS[film.type] ?? "#4a4a4a"}30`,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              >
                {TYPE_LABELS[film.type] ?? "—"}
              </span>
              {/* Title */}
              <div className="flex-1">
                <span
                  className="text-[11px] italic"
                  style={{
                    color: "#D3C4A5",
                    fontFamily: "Noto Serif, Georgia, serif",
                    fontStyle: "italic",
                  }}
                >
                  {film.title}
                </span>
                <span
                  className="ml-2 text-[9px]"
                  style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
                >
                  {film.year}
                  {film.director ? ` · ${film.director}` : ""}
                </span>
              </div>
            </div>
            <div
              className="text-[10px] leading-[1.7] pl-7"
              style={{ color: "#4a4a4a", fontFamily: "Noto Serif, Georgia, serif" }}
            >
              {film.note}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
