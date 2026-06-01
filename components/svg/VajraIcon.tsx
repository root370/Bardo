interface VajraIconProps {
  size?: number;
  color?: string;
  className?: string;
}

export default function VajraIcon({
  size = 24,
  color = "#E49B0F",
  className = "",
}: VajraIconProps) {
  const w = size;
  const h = size * 1.6;
  const cx = w / 2;
  const cy = h / 2;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Central shaft */}
      <line x1={cx} y1={h * 0.08} x2={cx} y2={h * 0.92} stroke={color} strokeWidth="0.8" />

      {/* Centre hub */}
      <ellipse cx={cx} cy={cy} rx={w * 0.22} ry={h * 0.06} stroke={color} strokeWidth="0.7" fill="none" />
      <ellipse cx={cx} cy={cy} rx={w * 0.12} ry={h * 0.03} stroke={color} strokeWidth="0.5" fill="none" opacity={0.6} />

      {/* Upper prongs (5 tines, simplified to 3 visible) */}
      {[-1, 0, 1].map((offset, i) => {
        const baseX = cx + offset * w * 0.18;
        const tipX = cx + offset * w * 0.26;
        const tipY = h * 0.08;
        const baseY = cy - h * 0.14;
        return (
          <path
            key={`up-${i}`}
            d={`M ${baseX} ${baseY} Q ${(baseX + tipX) / 2} ${(baseY + tipY) / 2} ${tipX} ${tipY}`}
            stroke={color}
            strokeWidth={i === 0 ? "0.8" : "0.6"}
            fill="none"
            opacity={i === 0 ? 1 : 0.65}
          />
        );
      })}

      {/* Upper spoke rings */}
      <ellipse cx={cx} cy={cy - h * 0.14} rx={w * 0.22} ry={h * 0.025} stroke={color} strokeWidth="0.5" fill="none" opacity={0.5} />

      {/* Lower prongs (mirror) */}
      {[-1, 0, 1].map((offset, i) => {
        const baseX = cx + offset * w * 0.18;
        const tipX = cx + offset * w * 0.26;
        const tipY = h * 0.92;
        const baseY = cy + h * 0.14;
        return (
          <path
            key={`dn-${i}`}
            d={`M ${baseX} ${baseY} Q ${(baseX + tipX) / 2} ${(baseY + tipY) / 2} ${tipX} ${tipY}`}
            stroke={color}
            strokeWidth={i === 0 ? "0.8" : "0.6"}
            fill="none"
            opacity={i === 0 ? 1 : 0.65}
          />
        );
      })}

      {/* Lower spoke rings */}
      <ellipse cx={cx} cy={cy + h * 0.14} rx={w * 0.22} ry={h * 0.025} stroke={color} strokeWidth="0.5" fill="none" opacity={0.5} />
    </svg>
  );
}
