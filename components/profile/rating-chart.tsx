import { TrendingUp } from "lucide-react";
import type { RatingPoint } from "@/lib/api/leaderboards";

export function RatingChart({
  currentRating,
  points,
  compact = false,
}: {
  currentRating: number;
  points: RatingPoint[];
  compact?: boolean;
}) {
  // Always anchor timeline at starting 1,200 Elo + each immutable ledger point
  const series = [
    { label: "Start", rating: 1200, delta: 0 },
    ...points.map((p, idx) => ({
      label: `M${idx + 1}`,
      rating: p.rating_after,
      delta: p.rating_delta,
    })),
  ];

  const lifetimeDelta = currentRating - 1200;
  const ratings = series.map((s) => s.rating);
  const minVal = Math.min(...ratings, 1150) - 15;
  const maxVal = Math.max(...ratings, 1250) + 15;
  const span = Math.max(maxVal - minVal, 40);

  const width = 460;
  const height = compact ? 96 : 150;
  const padX = 16;
  const padY = 14;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const coords = series.map((pt, i) => {
    const x =
      series.length === 1
        ? padX + plotW / 2
        : padX + (i / (series.length - 1)) * plotW;
    const y = padY + plotH - ((pt.rating - minVal) / span) * plotH;
    return { ...pt, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  });

  const linePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPoints =
    coords.length > 1
      ? `${coords[0].x},${height - padY} ${linePoints} ${coords[coords.length - 1].x},${height - padY}`
      : "";

  return (
    <div className="rally-card rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-bold">Rating Progression</h2>
        </div>
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-lg font-black">{currentRating.toLocaleString()}</span>
          <span
            className={`text-xs font-extrabold ${
              lifetimeDelta >= 0 ? "text-court-strong" : "text-smash"
            }`}
          >
            {lifetimeDelta >= 0 ? `+${lifetimeDelta}` : lifetimeDelta} lifetime
          </span>
        </div>
      </div>

      {points.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4">
          Starting at 1,200 Elo. Complete your first mutually confirmed ranked match to
          plot your rating progression curve.
        </p>
      ) : (
        <div className="w-full">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`Elo rating progression chart currently at ${currentRating}`}
            className="w-full h-auto overflow-visible"
          >
            <defs>
              <linearGradient id="rallyEloFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal baseline grid */}
            <line
              x1={padX}
              y1={height - padY}
              x2={width - padX}
              y2={height - padY}
              stroke="var(--border)"
              strokeWidth="1"
            />

            {areaPoints ? (
              <polygon
                points={areaPoints}
                fill="url(#rallyEloFill)"
                className="text-court"
              />
            ) : null}

            <polyline
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={linePoints}
              className="text-court"
            />

            {coords.map((c, idx) => (
              <circle
                key={idx}
                cx={c.x}
                cy={c.y}
                r={idx === coords.length - 1 ? 5 : 3}
                className={
                  idx === coords.length - 1
                    ? "fill-volt stroke-court"
                    : "fill-court stroke-surface"
                }
                strokeWidth="1.8"
              >
                <title>{`${c.label}: ${c.rating} Elo`}</title>
              </circle>
            ))}
          </svg>

          <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>Start (1,200)</span>
            <span>{points.length} rated {points.length === 1 ? "event" : "events"}</span>
            <span>Now ({currentRating.toLocaleString()})</span>
          </div>
        </div>
      )}
    </div>
  );
}

