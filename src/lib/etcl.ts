import { ForecastDay, fetchForecastByLocation } from "./weather";

export async function estimateETCLForLocation(location?: string, storageType?: string) {
  const days = await fetchForecastByLocation(location);
  return estimateETCL(days, storageType);
}

export function estimateETCL(forecastDays: ForecastDay[], storageType?: string) {
  if (!forecastDays || !forecastDays.length) return { level: "Unknown", hours: Infinity, summary: "No data" };

  // Compute simple risk score from forecast: humidity and rainProb increase risk, high temp increases mold risk for some crops
  let score = 0;
  for (const d of forecastDays) {
    if (d.humidity >= 85) score += 3;
    else if (d.humidity >= 75) score += 2;
    else if (d.humidity >= 65) score += 1;

    if (d.rainProb >= 70) score += 3;
    else if (d.rainProb >= 40) score += 2;

    if (d.tempC >= 36) score += 1;
  }

  const avg = score / forecastDays.length;
  // Map avg score to ETCL hours and level
  if (avg >= 6) {
    return { level: "High", hours: 72, summary: "High risk of mold/aflatoxin. Move indoors and aerate." };
  }
  if (avg >= 3) {
    return { level: "Medium", hours: 168, summary: "Moderate risk. Monitor humidity and dry when possible." };
  }
  return { level: "Low", hours: 720, summary: "Low short-term risk. Continue normal storage practices." };
}

export type ETCLResult = { level: string; hours: number; summary: string };
