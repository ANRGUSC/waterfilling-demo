export interface Channel {
  index: number;
  noiseToGain: number; // ni/gi — the "floor" level
}

export interface WaterFillingResult {
  waterLevel: number; // 1/lambda*
  powers: number[]; // Pi* per channel (original ordering)
  rates: number[]; // Ri per channel (original ordering)
  totalRate: number;
  activeCount: number;
  sortedIndices: number[]; // channel indices sorted by ni/gi ascending
}

export interface PowerVsPtotPoint {
  ptot: number;
  [key: string]: number; // "p0", "p1", ... for each channel's power
}
