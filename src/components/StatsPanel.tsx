import type { WaterFillingResult } from '../types';
import type { Theme } from '../hooks/useTheme';

interface Props {
  result: WaterFillingResult;
  noiseToGainRatios: number[];
  channelColors: string[];
  theme: Theme;
}

export function StatsPanel({ result, noiseToGainRatios, channelColors, theme }: Props) {
  const isDark = theme === 'dark';

  return (
    <div className="flex flex-col gap-3">
      <h3 className={`text-sm font-semibold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        Statistics
      </h3>

      {/* Summary stats */}
      <div className={`grid grid-cols-2 gap-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
        <div className={`p-2 rounded ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Water Level 1/&lambda;*</div>
          <div className={`font-bold font-mono ${isDark ? 'text-cyan-400' : 'text-teal-600'}`}>
            {result.waterLevel.toFixed(4)}
          </div>
        </div>
        <div className={`p-2 rounded ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Total Rate</div>
          <div className={`font-bold font-mono ${isDark ? 'text-cyan-400' : 'text-teal-600'}`}>
            {result.totalRate.toFixed(4)} bits
          </div>
        </div>
        <div className={`p-2 rounded ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Active Channels</div>
          <div className={`font-bold font-mono ${isDark ? 'text-cyan-400' : 'text-teal-600'}`}>
            {result.activeCount} / {noiseToGainRatios.length}
          </div>
        </div>
        <div className={`p-2 rounded ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Power Used</div>
          <div className={`font-bold font-mono ${isDark ? 'text-cyan-400' : 'text-teal-600'}`}>
            {result.powers.reduce((s, p) => s + p, 0).toFixed(4)}
          </div>
        </div>
      </div>

      {/* Per-channel rates */}
      <div>
        <div className={`text-xs font-semibold mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Per-Channel Rates
        </div>
        <div className="flex flex-col gap-1">
          {result.rates.map((rate, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: channelColors[i % channelColors.length] }}
              />
              <span className={`w-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Ch {i + 1}
              </span>
              <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${result.totalRate > 0 ? (rate / result.totalRate) * 100 : 0}%`,
                    backgroundColor: channelColors[i % channelColors.length],
                    opacity: rate > 0 ? 1 : 0.2,
                  }}
                />
              </div>
              <span className={`w-14 text-right font-mono ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {rate.toFixed(3)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
