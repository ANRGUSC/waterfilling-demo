import { useState } from 'react';
import { BlockMath } from 'react-katex';
import type { Theme } from '../hooks/useTheme';

interface Props {
  theme: Theme;
}

export function EquationsPanel({ theme }: Props) {
  const [isOpen, setIsOpen] = useState(true);
  const isDark = theme === 'dark';

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 text-sm font-semibold uppercase tracking-wider cursor-pointer ${
          isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        Key Equations
      </button>

      {isOpen && (
        <div className={`mt-3 space-y-3 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          <div>
            <div className={`text-xs mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Per-channel rate:
            </div>
            <BlockMath math="R_i = \log_2\!\left(1 + \frac{P_i \, g_i}{n_i}\right)" />
          </div>

          <div>
            <div className={`text-xs mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Optimization problem:
            </div>
            <BlockMath math="\max_{\{P_i\}} \sum_{i=1}^{N} R_i \quad \text{s.t.} \quad \sum_{i=1}^{N} P_i \le P_{\text{tot}}, \;\; P_i \ge 0" />
          </div>

          <div>
            <div className={`text-xs mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Water-filling solution (KKT):
            </div>
            <BlockMath math="P_i^* = \max\!\left(\frac{1}{\lambda^*} - \frac{n_i}{g_i},\; 0\right)" />
          </div>

          <div>
            <div className={`text-xs mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Water level (chosen so power sums to P<sub>tot</sub>):
            </div>
            <BlockMath math="\frac{1}{\lambda^*} = \frac{P_{\text{tot}} + \sum_{i \in \mathcal{A}} \frac{n_i}{g_i}}{|\mathcal{A}|}" />
          </div>

          <p className={`text-xs italic ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            where A is the set of active channels (those receiving nonzero power).
            Channels with high n<sub>i</sub>/g<sub>i</sub> ("deep floors") may receive
            no power — the water doesn't reach them.
          </p>
        </div>
      )}
    </div>
  );
}
