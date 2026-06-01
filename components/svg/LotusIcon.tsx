interface LotusIconProps {
  size?: number;
  color?: string;
  glowColor?: string;
  className?: string;
  active?: boolean;
}

export default function LotusIcon({
  size = 28,
  color = "#E49B0F",
  glowColor = "#E49B0F",
  className = "",
  active = false,
}: LotusIconProps) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const r = s * 0.42;

  return (
    <svg
      width={s}
      height={s}
      viewBox={`0 0 ${s} ${s}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <filter id="lotus-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={active ? "2.5" : "1.5"} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter="url(#lotus-glow)" opacity={active ? 1 : 0.85}>
        {/* ── Outer petals (8) ── */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * Math.PI * 2) / 8;
          const px = cx + Math.cos(angle) * r * 0.82;
          const py = cy + Math.sin(angle) * r * 0.82;
          const cp1x = cx + Math.cos(angle - 0.5) * r * 0.55;
          const cp1y = cy + Math.sin(angle - 0.5) * r * 0.55;
          const cp2x = cx + Math.cos(angle + 0.5) * r * 0.55;
          const cp2y = cy + Math.sin(angle + 0.5) * r * 0.55;
          return (
            <path
              key={`outer-${i}`}
              d={`M ${cx} ${cy} Q ${cp1x} ${cp1y} ${px} ${py} Q ${cp2x} ${cp2y} ${cx} ${cy}`}
              stroke={color}
              strokeWidth={active ? "0.9" : "0.7"}
              fill="none"
              opacity={0.7}
            />
          );
        })}

        {/* ── Inner petals (8, rotated 22.5°) ── */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * Math.PI * 2) / 8 + Math.PI / 8;
          const px = cx + Math.cos(angle) * r * 0.52;
          const py = cy + Math.sin(angle) * r * 0.52;
          const cp1x = cx + Math.cos(angle - 0.6) * r * 0.32;
          const cp1y = cy + Math.sin(angle - 0.6) * r * 0.32;
          const cp2x = cx + Math.cos(angle + 0.6) * r * 0.32;
          const cp2y = cy + Math.sin(angle + 0.6) * r * 0.32;
          return (
            <path
              key={`inner-${i}`}
              d={`M ${cx} ${cy} Q ${cp1x} ${cp1y} ${px} ${py} Q ${cp2x} ${cp2y} ${cx} ${cy}`}
              stroke={color}
              strokeWidth={active ? "0.8" : "0.6"}
              fill="none"
              opacity={0.5}
            />
          );
        })}

        {/* ── Centre ring ── */}
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.16}
          stroke={color}
          strokeWidth={active ? "0.9" : "0.7"}
          fill={active ? `${glowColor}30` : "none"}
        />

        {/* ── Centre dot ── */}
        <circle cx={cx} cy={cy} r={r * 0.05} fill={color} />
      </g>
    </svg>
  );
}
