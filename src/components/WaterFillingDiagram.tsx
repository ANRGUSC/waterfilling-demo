import { useRef, useEffect } from 'react';
import type { WaterFillingResult } from '../types';
import type { Theme } from '../hooks/useTheme';

interface Props {
  noiseToGainRatios: number[];
  result: WaterFillingResult;
  channelColors: string[];
  theme: Theme;
}

const THEME_COLORS = {
  dark: {
    bg: '#0f172a',
    panelBg: '#1e293b',
    border: '#334155',
    floorFill: '#475569',
    floorStroke: '#64748b',
    waterLevelLine: '#22d3ee',
    text: '#f1f5f9',
    textMuted: '#94a3b8',
    axisLine: '#64748b',
  },
  light: {
    bg: '#f8fafc',
    panelBg: '#ffffff',
    border: '#cbd5e1',
    floorFill: '#cbd5e1',
    floorStroke: '#94a3b8',
    waterLevelLine: '#0891b2',
    text: '#0f172a',
    textMuted: '#475569',
    axisLine: '#94a3b8',
  },
};

export function WaterFillingDiagram({ noiseToGainRatios, result, channelColors, theme }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const colors = THEME_COLORS[theme];
    const width = container.clientWidth;
    const height = container.clientHeight;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Clear
    ctx.fillStyle = colors.panelBg;
    ctx.fillRect(0, 0, width, height);

    const n = noiseToGainRatios.length;
    const { waterLevel, powers, sortedIndices } = result;

    // Layout constants
    const margin = { top: 30, right: 30, bottom: 50, left: 60 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const barGap = 8;
    const barWidth = Math.max(20, (plotW - barGap * (n + 1)) / n);
    const totalBarsWidth = n * barWidth + (n + 1) * barGap;
    const offsetX = margin.left + (plotW - totalBarsWidth) / 2;

    // Y-axis scale: max is waterLevel + some padding, or at least max floor + 2
    const maxFloor = Math.max(...noiseToGainRatios);
    const yMax = Math.max(waterLevel * 1.25, maxFloor + 2);
    const yScale = (val: number) => margin.top + plotH * (1 - val / yMax);

    // Draw y-axis
    ctx.strokeStyle = colors.axisLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + plotH);
    ctx.lineTo(width - margin.right, margin.top + plotH);
    ctx.stroke();

    // Y-axis ticks
    ctx.fillStyle = colors.textMuted;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const numTicks = 5;
    for (let i = 0; i <= numTicks; i++) {
      const val = (yMax * i) / numTicks;
      const y = yScale(val);
      ctx.fillText(val.toFixed(1), margin.left - 8, y);
      if (i > 0) {
        ctx.strokeStyle = colors.border;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(margin.left, y);
        ctx.lineTo(width - margin.right, y);
        ctx.stroke();
      }
    }

    // Draw bars — sorted by ni/gi ascending (best to worst, left to right)
    for (let k = 0; k < n; k++) {
      const origIdx = sortedIndices[k];
      const floor = noiseToGainRatios[origIdx];
      const power = powers[origIdx];
      const color = channelColors[origIdx % channelColors.length];

      const x = offsetX + barGap + k * (barWidth + barGap);
      const yFloorTop = yScale(floor);
      const yBottom = yScale(0);

      // Floor (gray block)
      ctx.fillStyle = colors.floorFill;
      ctx.strokeStyle = colors.floorStroke;
      ctx.lineWidth = 1;
      ctx.fillRect(x, yFloorTop, barWidth, yBottom - yFloorTop);
      ctx.strokeRect(x, yFloorTop, barWidth, yBottom - yFloorTop);

      // Water (colored block on top of floor)
      if (power > 0.001) {
        const yWaterTop = yScale(floor + power);
        ctx.fillStyle = color + 'cc'; // slightly transparent
        ctx.fillRect(x, yWaterTop, barWidth, yFloorTop - yWaterTop);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, yWaterTop, barWidth, yFloorTop - yWaterTop);

        // Power label above water
        ctx.fillStyle = color;
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`P=${power.toFixed(2)}`, x + barWidth / 2, yWaterTop - 3);
      }

      // Floor label inside floor block
      ctx.fillStyle = colors.text;
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const floorMidY = (yFloorTop + yBottom) / 2;
      if (yBottom - yFloorTop > 18) {
        ctx.fillText(`${floor.toFixed(1)}`, x + barWidth / 2, floorMidY);
      }

      // Channel label below bar
      ctx.fillStyle = colors.textMuted;
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`Ch ${origIdx + 1}`, x + barWidth / 2, yBottom + 6);

      // ni/gi label below channel label
      ctx.fillStyle = colors.textMuted;
      ctx.font = '10px system-ui, sans-serif';
      ctx.fillText(`n/g=${floor.toFixed(1)}`, x + barWidth / 2, yBottom + 20);
    }

    // Water level line (dashed)
    if (waterLevel > 0) {
      const yWater = yScale(waterLevel);
      ctx.strokeStyle = colors.waterLevelLine;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(offsetX, yWater);
      ctx.lineTo(offsetX + totalBarsWidth, yWater);
      ctx.stroke();
      ctx.setLineDash([]);

      // Water level label
      ctx.fillStyle = colors.waterLevelLine;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`1/\u03BB* = ${waterLevel.toFixed(3)}`, offsetX + totalBarsWidth + 4, yWater - 2);
    }

    // Y-axis label
    ctx.save();
    ctx.translate(14, margin.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = colors.textMuted;
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Level', 0, 0);
    ctx.restore();
  }, [noiseToGainRatios, result, channelColors, theme]);

  return (
    <div ref={containerRef} className="w-full h-full min-h-[300px]">
      <canvas ref={canvasRef} />
    </div>
  );
}
