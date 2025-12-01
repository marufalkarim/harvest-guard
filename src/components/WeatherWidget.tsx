"use client";

import React, { useEffect, useState } from "react";
import { fetchForecastByLocation, banglaAdvisoryForForecast, ForecastDay } from "../lib/weather";

export default function WeatherWidget({ location, lang = "bn" }: { location?: string; lang?: "en" | "bn" }) {
  const [days, setDays] = useState<ForecastDay[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const f = await fetchForecastByLocation(location);
      if (!mounted) return;
      setDays(f);
    })();
    return () => { mounted = false; };
  }, [location]);

  return (
    <div className="rounded-lg border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-white p-3 text-sm">
      <div className="font-semibold text-blue-800 flex items-center gap-2">
        <span>🌤️</span>
        {lang === "en" ? "5-day Forecast" : "৫ দিনের পূর্বাভাস"}
      </div>
      <div className="mt-3 grid gap-2 max-h-64 overflow-auto">
        {days.map(d => (
          <div key={d.date} className="flex flex-col gap-1 rounded-lg bg-white p-2 border border-blue-100 hover:border-blue-300 transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="font-medium text-xs text-blue-900">{new Date(d.date).toLocaleDateString('en-GB', {month: 'short', day: 'numeric'})}</div>
              <div className="text-xs font-semibold text-orange-600">{d.tempC}°C</div>
            </div>
            <div className="text-xs text-zinc-600 flex gap-2">
              <span>💧 {d.humidity}%</span>
              <span>🌧️ {d.rainProb}%</span>
            </div>
            <div className="text-xs text-zinc-700 bg-blue-50 p-1 rounded mt-1">
              {lang === "en" ? advisoryInEnglish(d) : banglaAdvisoryForForecast(d)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function advisoryInEnglish(day: ForecastDay) {
  if (day.rainProb >= 70 && day.humidity >= 75) {
    return `Rain chance ${day.rainProb}% on ${day.date} → Move paddy under cover or into drying shelters.`;
  }
  if (day.tempC >= 36) {
    return `Heat alert ${day.tempC}°C → Reduce afternoon drying and aerate storage.`;
  }
  if (day.humidity >= 85) {
    return `High humidity ${day.humidity}% → Improve ventilation and keep grains elevated.`;
  }
  return `Favorable weather: temp ${day.tempC}°C, humidity ${day.humidity}%, rain ${day.rainProb}%.`;
}
