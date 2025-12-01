"use client";

import React, { useState } from "react";
import { analyzeCropImage } from "../lib/gemini";

export default function HealthScanner({ lang = "bn" }: { lang?: "en" | "bn" }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<{
    status: "healthy" | "diseased" | "uncertain";
    disease?: string;
    confidence: number;
    recommendations: string[];
    summary: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setResult(null);
    if (!f) { setPreview(null); return; }
    const url = URL.createObjectURL(f);
    setPreview(url);
  }

  async function analyze() {
    if (!file) return;
    setLoading(true);
    setResult(null);
    
    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = async () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(',')[1]; // Remove data:image/jpeg;base64, prefix
        
        const analysis = await analyzeCropImage(base64Data);

        setResult(analysis);
        setLoading(false);
      };
      
      reader.onerror = () => {
        setResult({
          status: "uncertain",
          confidence: 0,
          recommendations: [lang === "en" ? "Failed to read image" : "ছবি পড়তে ব্যর্থ"],
          summary: lang === "en" ? "Please try again" : "আবার চেষ্টা করুন"
        });
        setLoading(false);
      };
    } catch (e) {
      console.error(e);
      setResult({
        status: "uncertain",
        confidence: 0,
        recommendations: [lang === "en" ? "Analysis failed" : "বিশ্লেষণ ব্যর্থ"],
        summary: lang === "en" ? "Error occurred" : "ত্রুটি ঘটেছে"
      });
      setLoading(false);
    }
  }

  const statusColors = {
    healthy: "text-green-600 bg-green-50 border-green-200",
    diseased: "text-red-600 bg-red-50 border-red-200",
    uncertain: "text-yellow-600 bg-yellow-50 border-yellow-200"
  };

  const statusLabels = {
    healthy: lang === "en" ? "Healthy" : "সুস্থ",
    diseased: lang === "en" ? "Diseased" : "রোগাক্রান্ত",
    uncertain: lang === "en" ? "Uncertain" : "অনিশ্চিত"
  };

  return (
    <div className="rounded-xl border-2 border-zinc-100 p-4 md:p-6 text-sm">
      <div className="font-bold text-xl md:text-2xl mb-4 text-blue-800">
        {lang === "en" ? '📸 Crop Health Scanner' : '📸 ফসল স্বাস্থ্য স্ক্যানার'}
      </div>
      <div className="mt-2 grid gap-4">
        <label className="cursor-pointer rounded-lg border-2 border-dashed border-green-300 bg-green-50 p-6 text-center transition-all duration-300 hover:border-green-500 hover:bg-green-100">
          <div className="text-5xl mb-3">📷</div>
          <div className="text-sm font-semibold text-green-700">
            {lang === "en" ? 'Choose Crop Image' : 'ফসলের ছবি নির্বাচন করুন'}
          </div>
          <div className="text-xs text-zinc-500 mt-2">
            {lang === "en" ? 'Take a clear photo of your crop' : 'আপনার ফসলের একটি স্পষ্ট ছবি তুলুন'}
          </div>
          <input type="file" accept="image/*" onChange={onFile} className="hidden" />
        </label>

        {preview && (
          <div className="animate-fadeIn">
            <img src={preview} alt="preview" className="max-h-64 w-full object-contain rounded-lg shadow-md border-2 border-zinc-200" />
          </div>
        )}

        <button 
          onClick={analyze} 
          className="rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100" 
          disabled={loading || !file}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-pulse">🔍</span>
              {lang === "en" ? 'Analyzing with AI...' : 'AI দিয়ে বিশ্লেষণ হচ্ছে...'}
            </span>
          ) : (
            lang === "en" ? '🤖 Analyze with AI' : '🤖 AI দিয়ে বিশ্লেষণ করুন'
          )}
        </button>

        {result && (
          <div className="animate-fadeIn space-y-4">
            {/* Status Badge */}
            <div className={`rounded-lg border-2 p-4 ${statusColors[result.status]}`}>
              <div className="flex items-center justify-between">
                <div className="font-bold text-lg">{statusLabels[result.status]}</div>
                <div className="text-sm font-semibold">{result.confidence}% {lang === "en" ? "confident" : "নিশ্চিত"}</div>
              </div>
              {result.disease && (
                <div className="mt-2 font-semibold">
                  {lang === "en" ? "Disease:" : "রোগ:"} {result.disease}
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="rounded-lg bg-blue-50 border-2 border-blue-200 p-4">
              <div className="font-semibold text-blue-800 mb-2">
                {lang === "en" ? "📋 Summary" : "📋 সারসংক্ষেপ"}
              </div>
              <div className="text-sm text-zinc-700">{result.summary}</div>
            </div>

            {/* Recommendations */}
            <div className="rounded-lg bg-green-50 border-2 border-green-200 p-4">
              <div className="font-semibold text-green-800 mb-3">
                {lang === "en" ? "💡 Recommendations" : "💡 সুপারিশ"}
              </div>
              <ul className="space-y-2">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx} className="text-sm text-zinc-700 flex gap-2">
                    <span className="text-green-600 font-bold">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
