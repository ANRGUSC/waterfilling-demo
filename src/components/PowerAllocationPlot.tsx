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
import type { PowerVsPtotPoint } from '../types';
import type { Theme } from '../hooks/useTheme';

interface Props {
  data: PowerVsPtotPoint[];
  numChannels: number;
  totalPower: number;
  channelColors: string[];
  theme: Theme;
}

export function PowerAllocationPlot({ data, numChannels, totalPower, channelColors, theme }: Props) {
  const isDark = theme === 'dark';

  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#1e293b' : '#ffffff';
  const tooltipBorder = isDark ? '#475569' : '#cbd5e1';

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis
          dataKey="ptot"
          type="number"
          domain={[0, 20]}
          tick={{ fill: axisColor, fontSize: 12 }}
          label={{
            value: 'Total Power (Ptot)',
            position: 'insideBottom',
            offset: -5,
            fill: axisColor,
            fontSize: 13,
          }}
        />
        <YAxis
          tick={{ fill: axisColor, fontSize: 12 }}
          label={{
            value: 'Allocated Power (Pi*)',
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
          labelFormatter={(val) => `Ptot = ${Number(val).toFixed(2)}`}
          formatter={(val: number | undefined, name: string | undefined) => {
            const chIdx = parseInt((name ?? '').replace('p', ''));
            return [(val ?? 0).toFixed(3), `Ch ${chIdx + 1}`];
          }}
        />
        <Legend
          formatter={(value: string) => {
            const chIdx = parseInt(value.replace('p', ''));
            return `Ch ${chIdx + 1}`;
          }}
          wrapperStyle={{ fontSize: '12px' }}
        />

        {/* Vertical line at current Ptot */}
        <ReferenceLine
          x={totalPower}
          stroke="#ef4444"
          strokeDasharray="6 3"
          strokeWidth={2}
          label={{
            value: `Ptot=${totalPower.toFixed(1)}`,
            position: 'top',
            fill: '#ef4444',
            fontSize: 11,
          }}
        />

        {/* One line per channel */}
        {Array.from({ length: numChannels }, (_, i) => (
          <Line
            key={i}
            type="linear"
            dataKey={`p${i}`}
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
