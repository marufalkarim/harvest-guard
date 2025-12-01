type ForecastDay = {
  date: string;
  tempC: number;
  humidity: number;
  rainProb: number; // 0-100
};

export type CurrentWeather = {
  tempC: number;
  humidity: number;
  windSpeedKph: number;
  rainLastHourMm: number;
  rainChance: number;
  description: string;
};

// Try to fetch from OpenWeatherMap if API key is provided via env.
// Otherwise return a mocked 5-day forecast used for offline/demo mode.
export async function fetchForecastByLocation(locationName?: string): Promise<ForecastDay[]> {
  const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
  if (apiKey && locationName) {
    try {
      // We'll use OpenWeatherMap Geocoding to get lat/lon, then OneCall
      const geoRes = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(locationName)}&limit=1&appid=${apiKey}`);
      const geo = await geoRes.json();
      if (geo && geo[0]) {
        const { lat, lon } = geo[0];
        const one = await fetch(`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,alerts&units=metric&appid=${apiKey}`);
        const data = await one.json();
        const days = (data.daily || []).slice(0, 5).map((d: any) => ({
          date: new Date(d.dt * 1000).toISOString().slice(0, 10),
          tempC: Math.round(d.temp.day),
          humidity: Math.round(d.humidity),
          rainProb: Math.round((d.pop ?? 0) * 100),
        }));
        return days;
      }
    } catch (e) {
      console.error("Weather fetch failed", e);
    }
  }

  // Mocked fallback (useful for offline or when no API key provided)
  const now = new Date();
  const mock: ForecastDay[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
    mock.push({
      date: d.toISOString().slice(0, 10),
      tempC: 28 + Math.round(Math.random() * 8),
      humidity: 60 + Math.round(Math.random() * 30),
      rainProb: Math.round(Math.random() * 100),
    });
  }
  return mock;
}

export async function fetchCurrentWeatherByCoords(lat: number, lon: number): Promise<CurrentWeather | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
  if (!apiKey) {
    console.warn("OpenWeather API key missing. Returning null for current weather.");
    return null;
  }

  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
    if (!res.ok) {
      console.error("OpenWeather current weather fetch failed", res.status, res.statusText);
      return null;
    }

    const data = await res.json();
    const rainLastHourRaw = typeof data.rain?.["1h"] === "number" ? data.rain["1h"] : 0;
    const rainChance = typeof data.clouds?.all === "number"
      ? data.clouds.all
      : Math.min(100, Math.round(rainLastHourRaw * 25));

    return {
      tempC: typeof data.main?.temp === "number" ? Math.round(data.main.temp) : 0,
      humidity: typeof data.main?.humidity === "number" ? Math.round(data.main.humidity) : 0,
      windSpeedKph: typeof data.wind?.speed === "number" ? Math.round(data.wind.speed * 3.6) : 0,
      rainLastHourMm: Math.round(rainLastHourRaw * 10) / 10,
      rainChance: Math.min(100, Math.max(0, rainChance)),
      description: data.weather?.[0]?.description ?? "",
    };
  } catch (error) {
    console.error("OpenWeather current weather error", error);
    return null;
  }
}

export function banglaAdvisoryForForecast(day: ForecastDay, cropType = "Paddy") {
  // Simple rules for demo:
  // - rainProb > 70 and humidity>80 => risky for drying
  // - tempC>35 and humidity>60 => heat risk
  if (day.rainProb >= 70 && day.humidity >= 75) {
    return `আসন্ন ${day.date} বৃষ্টিপাত ${day.rainProb}% → ধান দ্রুত ঢেকে রাখুন অথবা শুকানো স্থলে রাখুন`;
  }
  if (day.tempC >= 36) {
    return `তাপমাত্রা ${day.tempC}°C উঠবে → বিকেলে ডানা/শুকানোর কাজ কম করুন`;
  }
  if (day.humidity >= 85) {
    return `উচ্চ আর্দ্রতা ${day.humidity}% → খোলা জায়গায় শেয়ারড রাখলে আর্দ্রতা কমান`;
  }
  return `আবহাওয়া অনুকূল: তাপ ${day.tempC}°C, আর্দ্রতা ${day.humidity}%, বৃষ্টি ${day.rainProb}%`;
}

export type { ForecastDay };
