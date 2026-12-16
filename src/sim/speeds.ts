export interface SpeedPreset {
  id: string;
  label: string;
  daysPerSecond: number;
  /** Readout under the date, e.g. "1 second = 1 week". */
  rate: string;
}

export const SPEEDS: SpeedPreset[] = [
  { id: "real", label: "Real", daysPerSecond: 1 / 86_400, rate: "1 second" },
  { id: "hour", label: "Hour", daysPerSecond: 1 / 24, rate: "1 hour" },
  { id: "day", label: "Day", daysPerSecond: 1, rate: "1 day" },
  { id: "week", label: "Week", daysPerSecond: 7, rate: "1 week" },
  { id: "month", label: "Month", daysPerSecond: 30.44, rate: "1 month" },
  { id: "year", label: "Year", daysPerSecond: 365.25, rate: "1 year" },
];

/**
 * Opens at 1 week per second so the planets visibly orbit straight away
 * (Earth laps the Sun in under a minute). Real time looks frozen.
 */
export const DEFAULT_SPEED_ID = "week";

export function getSpeed(id: string): SpeedPreset {
  return SPEEDS.find((s) => s.id === id) ?? SPEEDS[0]!;
}
