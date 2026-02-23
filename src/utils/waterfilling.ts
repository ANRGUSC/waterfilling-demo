import type { WaterFillingResult, PowerVsPtotPoint } from '../types';

const EPS = 1e-10;

/**
 * Solve the water-filling power allocation problem.
 *
 * Given N channels with noise-to-gain ratios (floors) f_i = n_i/g_i,
 * allocate total power Ptot to maximize sum-rate:
 *   P_i* = max(1/lambda* - f_i, 0)
 * where 1/lambda* (water level) satisfies sum(P_i*) = Ptot.
 */
export function solveWaterFilling(
  noiseToGainRatios: number[],
  totalPower: number,
): WaterFillingResult {
  const n = noiseToGainRatios.length;

  // Sort channel indices by floor (ni/gi) ascending — best channels first
  const sortedIndices = Array.from({ length: n }, (_, i) => i);
  sortedIndices.sort((a, b) => noiseToGainRatios[a] - noiseToGainRatios[b]);

  const floors = sortedIndices.map((i) => noiseToGainRatios[i]);

  if (totalPower <= EPS) {
    return {
      waterLevel: floors[0],
      powers: new Array(n).fill(0),
      rates: new Array(n).fill(0),
      totalRate: 0,
      activeCount: 0,
      sortedIndices,
    };
  }

  // Iteratively find the number of active channels
  // Start assuming all channels are active, remove the worst if water level is below its floor
  let numActive = n;
  let waterLevel = 0;

  while (numActive > 0) {
    const sumFloors = floors.slice(0, numActive).reduce((s, f) => s + f, 0);
    waterLevel = (totalPower + sumFloors) / numActive;

    // Check if the worst active channel has floor above water level
    if (waterLevel >= floors[numActive - 1] - EPS) {
      break;
    }
    numActive--;
  }

  // Compute per-channel powers and rates (in original ordering)
  const powers = new Array(n).fill(0);
  const rates = new Array(n).fill(0);

  for (let k = 0; k < numActive; k++) {
    const origIdx = sortedIndices[k];
    const floor = noiseToGainRatios[origIdx];
    const p = Math.max(waterLevel - floor, 0);
    powers[origIdx] = p;
    rates[origIdx] = Math.log2(waterLevel / floor);
  }

  const totalRate = rates.reduce((s, r) => s + r, 0);

  return {
    waterLevel,
    powers,
    rates,
    totalRate,
    activeCount: numActive,
    sortedIndices,
  };
}

/**
 * Generate power-vs-Ptot sweep data for a Recharts line plot.
 *
 * Includes exact inflection points where each channel activates,
 * plus evenly-spaced samples between them.
 */
export function generatePowerVsPtotData(
  noiseToGainRatios: number[],
  ptotMax: number,
  numPoints: number = 200,
): PowerVsPtotPoint[] {
  const n = noiseToGainRatios.length;

  // Sort floors ascending
  const sortedIndices = Array.from({ length: n }, (_, i) => i);
  sortedIndices.sort((a, b) => noiseToGainRatios[a] - noiseToGainRatios[b]);
  const floors = sortedIndices.map((i) => noiseToGainRatios[i]);

  // Compute inflection points: Ptot at which the k-th channel activates
  // k-th channel (0-indexed in sorted order) activates when water level = floors[k]
  // At that point, Ptot = sum_{i=0}^{k} (floors[k] - floors[i])
  const inflections: number[] = [0];
  for (let k = 0; k < n; k++) {
    let ptotActivate = 0;
    for (let i = 0; i <= k; i++) {
      ptotActivate += floors[k] - floors[i];
    }
    if (ptotActivate > EPS && ptotActivate <= ptotMax) {
      inflections.push(ptotActivate);
    }
  }

  // Build set of Ptot values to evaluate: inflections + uniform grid
  const ptotSet = new Set<number>();
  for (const p of inflections) {
    ptotSet.add(Math.round(p * 1e8) / 1e8);
  }
  for (let i = 0; i <= numPoints; i++) {
    ptotSet.add(Math.round((ptotMax * i) / numPoints * 1e8) / 1e8);
  }

  const ptotValues = Array.from(ptotSet).sort((a, b) => a - b);

  // Evaluate water-filling at each Ptot
  const data: PowerVsPtotPoint[] = [];
  for (const ptot of ptotValues) {
    const result = solveWaterFilling(noiseToGainRatios, ptot);
    const point: PowerVsPtotPoint = { ptot };
    for (let i = 0; i < n; i++) {
      point[`p${i}`] = result.powers[i];
    }
    data.push(point);
  }

  return data;
}
