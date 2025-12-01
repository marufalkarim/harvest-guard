"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { CurrentWeather } from "../lib/weather";
import { fetchCurrentWeatherByCoords } from "../lib/weather";
import { generateWeatherRiskInsight, type WeatherRiskInsight } from "../lib/gemini";

const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
) as typeof import("react-leaflet").MapContainer;

const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
) as typeof import("react-leaflet").TileLayer;

const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
) as typeof import("react-leaflet").Marker;

const Popup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
) as typeof import("react-leaflet").Popup;

const LOCATIONS = [
  { id: "dhaka", name: "Dhaka", lat: 23.8103, lon: 90.4125, cropType: "Paddy", storageType: "Jute Bag Stack" },
  { id: "rajshahi", name: "Rajshahi", lat: 24.3636, lon: 88.6241, cropType: "Mango", storageType: "Open Area" },
  { id: "sylhet", name: "Sylhet", lat: 24.8949, lon: 91.8687, cropType: "Tea", storageType: "Warehouse" },
  { id: "chattogram", name: "Chattogram", lat: 22.3569, lon: 91.7832, cropType: "Rice", storageType: "Silo" },
  { id: "khulna", name: "Khulna", lat: 22.8456, lon: 89.5403, cropType: "Paddy", storageType: "Open Area" },
  { id: "rangpur", name: "Rangpur", lat: 25.7439, lon: 89.2752, cropType: "Potato", storageType: "Cold Storage" },
];

const defaultCenter: [number, number] = [23.7772, 90.3994];

type Props = {
  lang?: "en" | "bn";
};

export default function RiskMap({ lang = "bn" }: Props) {
  const [selectedId, setSelectedId] = useState<string>(LOCATIONS[0].id);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [insight, setInsight] = useState<WeatherRiskInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const selectedLocation = useMemo(
    () => LOCATIONS.find((loc) => loc.id === selectedId) ?? LOCATIONS[0],
    [selectedId]
  );

  useEffect(() => {
    let active = true;

    async function loadInsights() {
      if (!selectedLocation) return;
      setLoading(true);
      setError(null);
      setWeather(null);
      setInsight(null);
      try {
        const weatherData = await fetchCurrentWeatherByCoords(selectedLocation.lat, selectedLocation.lon);
        if (!active) return;
        if (!weatherData) {
          setWeather(null);
          setInsight(null);
          setError(
            lang === "en"
              ? "Weather data unavailable. Check your OpenWeather API key."
              : "আবহাওয়ার ডেটা পাওয়া যায়নি। আপনার OpenWeather API কী যাচাই করুন।"
          );
          setLoading(false);
          return;
        }

        setWeather(weatherData);
        const aiInsight = await generateWeatherRiskInsight(selectedLocation.name, weatherData, {
          cropType: selectedLocation.cropType,
          storageType: selectedLocation.storageType,
        });
        if (!active) return;
        setInsight(aiInsight);
        setLastUpdated(new Date());
      } catch (err) {
        console.error(err);
        if (active) {
          setError(lang === "en" ? "Failed to load risk insight." : "ঝুঁকি বিশ্লেষণ লোড করতে ব্যর্থ।");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInsights();

    return () => {
      active = false;
    };
  }, [lang, selectedLocation, refreshToken]);

  useEffect(() => {
    (async () => {
      if (typeof window === "undefined") return;
      const L = await import("leaflet");
      const icon = L.icon({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      });
      L.Marker.prototype.options.icon = icon;
    })();
  }, []);

  const handleSelect = (id: string) => {
    setSelectedId((prev) => {
      if (prev === id) {
        setRefreshToken((token) => token + 1);
        return prev;
      }
      return id;
    });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              onClick={() => handleSelect(loc.id)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-200 ${
                loc.id === selectedId
                  ? "border-green-600 bg-green-100 text-green-700"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-green-400 hover:text-green-600"
              }`}
            >
              {lang === "en" ? loc.name : loc.name}
            </button>
          ))}
        </div>
        <div className="h-[320px] sm:h-[360px] w-full overflow-hidden rounded-3xl border border-amber-200 shadow-sm">
          <MapContainer
            center={selectedLocation ? [selectedLocation.lat, selectedLocation.lon] : defaultCenter}
            zoom={6.5}
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
            {LOCATIONS.map((loc) => (
              <Marker
                key={loc.id}
                position={[loc.lat, loc.lon]}
                eventHandlers={{
                  click: () => handleSelect(loc.id),
                }}
              >
                <Popup>
                  <div className="text-sm font-semibold">{loc.name}</div>
                  <div className="text-xs text-zinc-600">{lang === "en" ? `${loc.cropType} focus` : `${loc.cropType} ফোকাস`}</div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      <aside className="rounded-3xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 text-sm shadow-sm">
        <header className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase text-amber-600 font-semibold tracking-wide">
              {lang === "en" ? "Current risk" : "বর্তমান ঝুঁকি"}
            </div>
            <div className="text-lg font-bold text-amber-900">{selectedLocation.name}</div>
          </div>
          <div className="text-xs text-amber-600">
            {lastUpdated
              ? `${lang === "en" ? "Updated" : "আপডেট"}: ${lastUpdated.toLocaleTimeString(lang === "en" ? "en-US" : "bn-BD", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : lang === "en"
              ? "Awaiting data"
              : "ডেটার অপেক্ষায়"}
          </div>
        </header>

        {loading ? (
          <div className="flex items-center gap-2 text-amber-700">
            <span className="animate-spin">⏳</span>
            {lang === "en" ? "Analysing live conditions..." : "লাইভ পরিস্থিতি বিশ্লেষণ হচ্ছে..."}
          </div>
        ) : error ? (
          <div className="text-red-600">❌ {error}</div>
        ) : (
          <div className="space-y-3">
            {weather && (
              <div className="rounded-lg border border-white/60 bg-white/80 p-3">
                <div className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
                  {lang === "en" ? "Live weather" : "লাইভ আবহাওয়া"}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-amber-900">
                  <Metric label={lang === "en" ? "Temperature" : "তাপমাত্রা"} value={`${weather.tempC}°C`} />
                  <Metric label={lang === "en" ? "Humidity" : "আর্দ্রতা"} value={`${weather.humidity}%`} />
                  <Metric label={lang === "en" ? "Wind" : "বাতাস"} value={`${weather.windSpeedKph} km/h`} />
                  <Metric label={lang === "en" ? "Rain (1h)" : "বৃষ্টি (১ ঘন্টা)"} value={`${weather.rainLastHourMm} mm`} />
                  <Metric label={lang === "en" ? "Cloud/Rain chance" : "মেঘ/বৃষ্টির সম্ভাবনা"} value={`${weather.rainChance}%`} />
                  <Metric label={lang === "en" ? "Conditions" : "পরিস্থিতি"} value={weather.description || (lang === "en" ? "Clear" : "স্বচ্ছ" )} />
                </div>
              </div>
            )}

            {insight && (
              <div className="rounded-lg border border-white/60 bg-white/90 p-3 text-xs text-amber-900">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-amber-800">
                    {lang === "en" ? "AI Risk Summary" : "AI ঝুঁকি সারাংশ"}
                  </div>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                    {insight.riskLevel}
                  </span>
                </div>
                <p className="mt-2 leading-relaxed">{insight.summary}</p>
                {!!insight.alerts.length && (
                  <div className="mt-3">
                    <div className="font-semibold text-amber-700">
                      {lang === "en" ? "Alerts" : "সতর্কতা"}
                    </div>
                    <ul className="mt-1 space-y-1">
                      {insight.alerts.map((alert, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span>•</span>
                          <span>{alert}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {!!insight.recommendations.length && (
                  <div className="mt-3">
                    <div className="font-semibold text-amber-700">
                      {lang === "en" ? "Recommended actions" : "প্রস্তাবিত পদক্ষেপ"}
                    </div>
                    <ul className="mt-1 space-y-1">
                      {insight.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span>→</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setRefreshToken((token) => token + 1)}
          className="mt-4 w-full rounded-full border border-amber-300 bg-white py-2 text-xs font-semibold text-amber-700 transition-colors duration-200 hover:bg-amber-100"
        >
          {lang === "en" ? "Refresh analysis" : "বিশ্লেষণ রিফ্রেশ করুন"}
        </button>
      </aside>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-amber-500">{label}</div>
      <div className="text-sm font-semibold text-amber-900">{value}</div>
    </div>
  );
}
