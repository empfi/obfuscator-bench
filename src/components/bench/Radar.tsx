import { CATEGORY_MAX } from "@/data/benchmarks";

interface RadarProps {
  scores: { id: string; title: string; score: number }[];
  color: string;
}

export function Radar({ scores, color }: RadarProps) {
  const cx = 230;
  const cy = 175;
  const R = 115;
  const pt = (i: number, r: number): [number, number] => {
    const a = (-90 + i * (360 / scores.length)) * (Math.PI / 180);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = (r: number) => scores.map((_, i) => pt(i, r).join(",")).join(" ");
  const shape = scores.map((c, i) => pt(i, (c.score / CATEGORY_MAX) * R).join(",")).join(" ");

  return (
    <svg
      className="bm-radar"
      viewBox="-10 5 480 340"
      role="img"
      style={{ "--c": color } as React.CSSProperties}
      aria-label={`Radar chart: ${scores.map((c) => `${c.title} ${c.score} of ${CATEGORY_MAX}`).join(", ")}`}
    >
      {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} className="ring" points={poly(R * f)} />)}
      {scores.map((c, i) => <line key={c.id} className="axis" x1={cx} y1={cy} x2={pt(i, R)[0]} y2={pt(i, R)[1]} />)}
      <polygon className="area" points={shape} />
      {scores.map((c, i) => {
        const [x, y] = pt(i, (c.score / CATEGORY_MAX) * R);
        return <circle key={c.id} className="dot" cx={x} cy={y} r="4.5" />;
      })}
      {scores.map((c, i) => {
        const [x, y] = pt(i, R + 22);
        const anchor = Math.abs(x - cx) < 6 ? "middle" : x > cx ? "start" : "end";
        return (
          <text key={c.id} x={x} y={y} textAnchor={anchor} dominantBaseline="middle">
            {c.title}
            <tspan className="val" x={x} dy="16">{c.score}</tspan>
          </text>
        );
      })}
    </svg>
  );
}
