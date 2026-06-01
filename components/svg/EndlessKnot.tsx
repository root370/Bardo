interface EndlessKnotProps {
  size?: number;
  color?: string;
  className?: string;
  opacity?: number;
}

export default function EndlessKnot({
  size = 200,
  color = "#E49B0F",
  className = "",
  opacity = 1,
}: EndlessKnotProps) {
  const s = size;

  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ opacity }}
    >
      <defs>
        <style>{`
          .ek-stroke {
            stroke: ${color};
            stroke-width: 1.2;
            fill: none;
            stroke-linecap: square;
          }
          .ek-stroke-thin {
            stroke: ${color};
            stroke-width: 0.7;
            fill: none;
            stroke-linecap: square;
            opacity: 0.6;
          }
        `}</style>
      </defs>

      {/* Outer frame — square border */}
      <rect x="10" y="10" width="80" height="80" className="ek-stroke-thin" />

      {/* ── Endless Knot paths — simplified geometric approximation ── */}
      {/* Horizontal loops */}
      <path d="M 10 30 L 30 30 L 30 20 L 50 20 L 50 30 L 70 30 L 70 20 L 90 20" className="ek-stroke" />
      <path d="M 10 50 L 30 50 L 30 40 L 50 40 L 50 50 L 70 50 L 70 40 L 90 40" className="ek-stroke" />
      <path d="M 10 70 L 30 70 L 30 60 L 50 60 L 50 70 L 70 70 L 70 60 L 90 60" className="ek-stroke" />

      {/* Horizontal loops (lower half) */}
      <path d="M 10 80 L 30 80 L 30 70" className="ek-stroke" opacity="0.5" />
      <path d="M 90 80 L 70 80 L 70 70" className="ek-stroke" opacity="0.5" />

      {/* Vertical loops */}
      <path d="M 30 10 L 30 30 L 20 30 L 20 50 L 30 50 L 30 70 L 20 70 L 20 90" className="ek-stroke" />
      <path d="M 50 10 L 50 30 L 40 30 L 40 50 L 50 50 L 50 70 L 40 70 L 40 90" className="ek-stroke" />
      <path d="M 70 10 L 70 30 L 60 30 L 60 50 L 70 50 L 70 70 L 60 70 L 60 90" className="ek-stroke" />

      {/* Interlace bridges — over/under simulation */}
      {/* Cover intersections selectively to create weave effect */}
      <rect x="28" y="28" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="48" y="28" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="68" y="28" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="28" y="48" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="48" y="48" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="68" y="48" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="28" y="68" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="48" y="68" width="4" height="4" fill="#000" opacity="0.8" />
      <rect x="68" y="68" width="4" height="4" fill="#000" opacity="0.8" />

      {/* Redraw intersecting paths on top for weave */}
      <line x1="30" y1="28" x2="30" y2="32" stroke={color} strokeWidth="1.2" />
      <line x1="50" y1="28" x2="50" y2="32" stroke={color} strokeWidth="1.2" />
      <line x1="70" y1="28" x2="70" y2="32" stroke={color} strokeWidth="1.2" />
      <line x1="30" y1="48" x2="30" y2="52" stroke={color} strokeWidth="1.2" />
      <line x1="50" y1="48" x2="50" y2="52" stroke={color} strokeWidth="1.2" />
      <line x1="70" y1="48" x2="70" y2="52" stroke={color} strokeWidth="1.2" />
      <line x1="30" y1="68" x2="30" y2="72" stroke={color} strokeWidth="1.2" />
      <line x1="50" y1="68" x2="50" y2="72" stroke={color} strokeWidth="1.2" />
      <line x1="70" y1="68" x2="70" y2="72" stroke={color} strokeWidth="1.2" />

      {/* Corner lotus nodes */}
      <circle cx="10" cy="10" r="2" stroke={color} strokeWidth="0.6" fill="none" />
      <circle cx="90" cy="10" r="2" stroke={color} strokeWidth="0.6" fill="none" />
      <circle cx="10" cy="90" r="2" stroke={color} strokeWidth="0.6" fill="none" />
      <circle cx="90" cy="90" r="2" stroke={color} strokeWidth="0.6" fill="none" />

      {/* Centre mark */}
      <circle cx="50" cy="50" r="2.5" stroke={color} strokeWidth="0.7" fill="none" opacity={0.4} />
      <circle cx="50" cy="50" r="0.8" fill={color} opacity={0.4} />
    </svg>
  );
}
