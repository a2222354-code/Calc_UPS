import { MaterialType } from '../data/wireCalculations';

interface WireCrossSectionSvgProps {
  diameterMm: number;
  material?: MaterialType;
  strands?: number;
}

export function WireCrossSectionSvg({
  diameterMm,
  material = 'cu',
  strands = 1,
}: WireCrossSectionSvgProps) {
  const safeD = Number.isFinite(diameterMm) && diameterMm > 0 ? diameterMm : 1;
  const r = Math.min(54, Math.max(4, safeD * 4.9));
  const ins = Math.min(61, r + 7);

  const coreFill = material === 'cu' ? '#C9763C' : '#94A3B8';
  const hiFill = material === 'cu' ? '#E09A62' : '#CBD5E1';

  return (
    <svg
      className="w-32 h-32 shrink-0 select-none"
      viewBox="0 0 132 132"
      role="img"
      aria-label="Сечение жилы в масштабе"
    >
      <circle
        cx="66"
        cy="66"
        r="63"
        fill="none"
        className="stroke-slate-200 dark:stroke-slate-700/70"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <circle
        cx="66"
        cy="66"
        r={ins}
        className="fill-[#1D3B4D] dark:fill-[#2B546B]"
      />
      <circle cx="66" cy="66" r={r} fill={coreFill} />
      <circle
        cx={66 - r * 0.28}
        cy={66 - r * 0.28}
        r={r * 0.42}
        fill={hiFill}
        opacity={0.55}
      />
      {strands > 1 && (
        <circle
          cx="66"
          cy="66"
          r={Math.max(2, r * 0.35)}
          fill="none"
          stroke="#18242C"
          strokeOpacity="0.25"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
      )}
    </svg>
  );
}
