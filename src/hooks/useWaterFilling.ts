import { useState, useMemo, useCallback } from 'react';
import { solveWaterFilling, generatePowerVsPtotData } from '../utils/waterfilling';
import type { WaterFillingResult, PowerVsPtotPoint } from '../types';

const CHANNEL_COLORS = [
  '#22d3ee', '#f97316', '#22c55e', '#a855f7',
  '#ef4444', '#3b82f6', '#eab308', '#ec4899',
];

// Preset configurations
const PRESETS = {
  equal: (n: number) => new Array(n).fill(2),
  gradual: (n: number) =>
    Array.from({ length: n }, (_, i) => 1 + (i * (n - 1)) / Math.max(n - 1, 1)),
  oneBad: (n: number) => {
    const arr = new Array(n).fill(1);
    arr[n - 1] = 8;
    return arr;
  },
  random: (n: number) =>
    Array.from({ length: n }, () => Math.round((0.1 + Math.random() * 9.9) * 10) / 10),
};

export type PresetName = keyof typeof PRESETS;

export function useWaterFilling() {
  const [numChannels, setNumChannels] = useState(4);
  const [totalPower, setTotalPower] = useState(10);
  const [noiseToGainRatios, setNoiseToGainRatios] = useState<number[]>(() =>
    PRESETS.gradual(4),
  );

  const setNumChannelsWrapped = useCallback((n: number) => {
    setNumChannels(n);
    setNoiseToGainRatios((prev) => {
      if (n > prev.length) {
        // Add new channels with value 2
        return [...prev, ...new Array(n - prev.length).fill(2)];
      }
      return prev.slice(0, n);
    });
  }, []);

  const setChannelNoiseToGain = useCallback((index: number, value: number) => {
    setNoiseToGainRatios((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }, []);

  const applyPreset = useCallback(
    (preset: PresetName) => {
      setNoiseToGainRatios(PRESETS[preset](numChannels));
    },
    [numChannels],
  );

  const result: WaterFillingResult = useMemo(
    () => solveWaterFilling(noiseToGainRatios, totalPower),
    [noiseToGainRatios, totalPower],
  );

  const sweepData: PowerVsPtotPoint[] = useMemo(
    () => generatePowerVsPtotData(noiseToGainRatios, 20, 200),
    [noiseToGainRatios],
  );

  return {
    numChannels,
    setNumChannels: setNumChannelsWrapped,
    totalPower,
    setTotalPower,
    noiseToGainRatios,
    setChannelNoiseToGain,
    applyPreset,
    result,
    sweepData,
    channelColors: CHANNEL_COLORS,
  };
}
