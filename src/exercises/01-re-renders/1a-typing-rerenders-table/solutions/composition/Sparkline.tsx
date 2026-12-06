const WIDTH = 96;
const HEIGHT = 24;

export function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  const step = values.length > 1 ? WIDTH / (values.length - 1) : WIDTH;
  const points = values.map((value, index) => `${(index * step).toFixed(1)},${(HEIGHT - (value / max) * (HEIGHT - 2) - 1).toFixed(1)}`);
  const last = values[values.length - 1] ?? 0;
  const first = values[0] ?? 0;
  const trendUp = last >= first;
  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`Sales trend ${trendUp ? 'up' : 'down'}`}>
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={trendUp ? 'var(--color-success)' : 'var(--color-danger)'}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
