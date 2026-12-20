"use client";

import type { Point } from "./client-state";

export default function ProfileChart({
  points,
  ariaLabel,
  axisLabel,
  startLabel,
  endLabel,
}: {
  points: Point[];
  ariaLabel: string;
  axisLabel: string;
  startLabel: string;
  endLabel: string;
}) {
  if (points.length < 2) return null;

  const W = 720;
  const H = 250;
  const plotL = 58;
  const plotR = 712;
  const plotT = 36;
  const plotB = 204;
  const eles = points.map((p) => p[1]);
  const max = Math.max(...eles);
  const floor = Math.max(max, 10);
  const pow = 10 ** Math.floor(Math.log10(floor));
  const n = floor / pow;
  const top = ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => n <= s + 1e-9) ?? 10) * pow;
  const yFor = (e: number) => plotB - (e / top) * (plotB - plotT);

  const coords = points.map(([t, e]) => {
    const x = plotL + t * (plotR - plotL);
    return [x, yFor(e)] as const;
  });

  const line = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${plotR},${plotB} L${plotL},${plotB} Z`;
  const first = coords[0];
  const last = coords[coords.length - 1];
  const rough = top / 4;
  const stepPow = 10 ** Math.floor(Math.log10(Math.max(rough, 1)));
  const sn = rough / stepPow;
  const tickStep = Math.max(1, (sn <= 1 ? 1 : sn <= 2 ? 2 : sn <= 5 ? 5 : 10) * stepPow);
  const tickValues: number[] = [];
  for (let v = 0; v <= top + 1e-6; v += tickStep) tickValues.push(v);
  if (tickValues[tickValues.length - 1] < top - 1e-6) tickValues.push(top);
  const ticks = tickValues.map((value) => ({ value, y: yFor(value) }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={ariaLabel}>
      <defs>
        <linearGradient id="terrain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#005b54" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#005b54" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {ticks.map((tick) => (
        <g key={tick.value}>
          <line x1={plotL} x2={plotR} y1={tick.y} y2={tick.y} className="chart-grid" />
          <text x={plotL - 10} y={tick.y + 4} textAnchor="end" className="chart-tick">
            {Number.isInteger(tick.value) ? tick.value : tick.value.toFixed(1)} m
          </text>
        </g>
      ))}
      <path d={area} fill="url(#terrain)" />
      <path
        d={line}
        fill="none"
        stroke="#005b54"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="chart-line"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={first[0]} cy={first[1]} r={4.5} className="chart-dot-start" />
      <circle cx={last[0]} cy={last[1]} r={4.5} className="chart-dot-end" />
      <text x={plotL} y={19} className="chart-axis-title">
        {axisLabel}
      </text>
      <text x={plotL} y={H - 12} className="chart-axis-label">
        {startLabel}
      </text>
      <text x={plotR} y={H - 12} textAnchor="end" className="chart-axis-label">
        {endLabel}
      </text>
    </svg>
  );
}
