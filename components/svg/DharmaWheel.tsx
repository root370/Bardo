interface DharmaWheelProps {
  size?: number;
  color?: string;
  className?: string;
  spinning?: boolean;
}

const r4 = (n: number) => Math.round(n * 10000) / 10000;

export default function DharmaWheel({
  size = 24,
  color = "#E49B0F",
  className = "",
  spinning = false,
}: DharmaWheelProps) {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.44;
  const hubR = size * 0.10;
  const innerR = size * 0.20;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${spinning ? "animate-spin-slow" : ""}`}
    >
      {/* Outer rim */}
      <circle cx={cx} cy={cy} r={outerR} stroke={color} strokeWidth="0.7" fill="none" />

      {/* Inner ring */}
      <circle cx={cx} cy={cy} r={innerR} stroke={color} strokeWidth="0.5" fill="none" opacity={0.6} />

      {/* Hub */}
      <circle cx={cx} cy={cy} r={hubR} stroke={color} strokeWidth="0.7" fill="none" />

      {/* 8 Spokes */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * Math.PI * 2) / 8 - Math.PI / 2;
        const x1 = r4(cx + Math.cos(angle) * hubR);
        const y1 = r4(cy + Math.sin(angle) * hubR);
        const x2 = r4(cx + Math.cos(angle) * outerR);
        const y2 = r4(cy + Math.sin(angle) * outerR);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth="0.6"
            opacity={0.8}
          />
        );
      })}

      {/* Rim teeth (decorative) */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * Math.PI * 2) / 8 + Math.PI / 8;
        const x1 = r4(cx + Math.cos(angle) * (outerR - size * 0.04));
        const y1 = r4(cy + Math.sin(angle) * (outerR - size * 0.04));
        const x2 = r4(cx + Math.cos(angle) * (outerR + size * 0.02));
        const y2 = r4(cy + Math.sin(angle) * (outerR + size * 0.02));
        return (
          <line
            key={`tooth-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth="0.8"
            opacity={0.5}
          />
        );
      })}
    </svg>
  );
}
