import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { WaterFillingResult } from '../types';
import type { Theme } from '../hooks/useTheme';

interface Props {
  noiseToGainRatios: number[];
  result: WaterFillingResult;
  channelColors: string[];
  theme: Theme;
}

interface RatePoint {
  pi: number;
  [key: string]: number;
}

export function RateVsPowerPlot({ noiseToGainRatios, result, channelColors, theme }: Props) {
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#1e293b' : '#ffffff';
  const tooltipBorder = isDark ? '#475569' : '#cbd5e1';

  const n = noiseToGainRatios.length;

  // Generate R_i(P_i) = log2(1 + P_i * g_i/n_i) = log2(1 + P_i / (n_i/g_i)) for each channel
  const data = useMemo(() => {
    const maxPi = 15;
    const numPoints = 150;
    const points: RatePoint[] = [];

    for (let j = 0; j <= numPoints; j++) {
      const pi = (maxPi * j) / numPoints;
      const point: RatePoint = { pi };
      for (let i = 0; i < n; i++) {
        const floor = noiseToGainRatios[i];
        point[`r${i}`] = Math.log2(1 + pi / floor);
      }
      points.push(point);
    }
    return points;
  }, [noiseToGainRatios, n]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis
          dataKey="pi"
          type="number"
          domain={[0, 15]}
          tick={{ fill: axisColor, fontSize: 12 }}
          label={{
            value: 'Power allocated to channel (Pi)',
            position: 'insideBottom',
            offset: -5,
            fill: axisColor,
            fontSize: 13,
          }}
        />
        <YAxis
          tick={{ fill: axisColor, fontSize: 12 }}
          label={{
            value: 'Rate Ri (bits/use)',
            angle: -90,
            position: 'insideLeft',
            offset: 10,
            fill: axisColor,
            fontSize: 13,
          }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: tooltipBg,
            border: `1px solid ${tooltipBorder}`,
            borderRadius: '6px',
            fontSize: '12px',
          }}
          labelFormatter={(val) => `Pi = ${Number(val).toFixed(2)}`}
          formatter={(val: number | undefined, name: string | undefined) => {
            const chIdx = parseInt((name ?? '').replace('r', ''));
            return [(val ?? 0).toFixed(3), `Ch ${chIdx + 1}`];
          }}
        />
        <Legend
          formatter={(value: string) => {
            const chIdx = parseInt(value.replace('r', ''));
            return `Ch ${chIdx + 1} (n/g=${noiseToGainRatios[chIdx].toFixed(1)})`;
          }}
          wrapperStyle={{ fontSize: '12px' }}
        />

        {/* Vertical reference lines at each channel's allocated power */}
        {Array.from({ length: n }, (_, i) => {
          const pi = result.powers[i];
          if (pi < 0.001) return null;
          return (
            <ReferenceLine
              key={`ref-${i}`}
              x={pi}
              stroke={channelColors[i % channelColors.length]}
              strokeDasharray="4 3"
              strokeWidth={1.5}
              strokeOpacity={0.6}
            />
          );
        })}

        {/* One curve per channel */}
        {Array.from({ length: n }, (_, i) => (
          <Line
            key={i}
            type="monotone"
            dataKey={`r${i}`}
            stroke={channelColors[i % channelColors.length]}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
