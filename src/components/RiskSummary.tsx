"use client";

import React, { useEffect, useState } from "react";
import { estimateETCLForLocation } from "../lib/etcl";

export default function RiskSummary({ location, storageType, lang = "bn" }: { location?: string; storageType?: string; lang?: "en" | "bn" }) {
  const [res, setRes] = useState<{ level: string; hours: number; summary: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const r = await estimateETCLForLocation(location, storageType);
      if (!mounted) return;
      setRes(r as any);
    })();
    return () => { mounted = false; };
  }, [location, storageType]);

  if (!res) return <div className="text-xs text-zinc-500 animate-pulse">{lang === "en" ? 'Loading risk...' : 'ঝুঁকি লোড হচ্ছে...'}</div>;

  const riskColors = {
    High: 'bg-red-100 border-red-300 text-red-800',
    Medium: 'bg-yellow-100 border-yellow-300 text-yellow-800',
    Low: 'bg-green-100 border-green-300 text-green-800'
  };
  
  const riskIcons = {
    High: '🚨',
    Medium: '⚠️',
    Low: '✅'
  };

  return (
    <div className={`mt-2 rounded-lg border-2 p-3 text-xs transition-all duration-300 ${riskColors[res.level as keyof typeof riskColors] || 'bg-gray-100 border-gray-300'}`}>
      <div className="font-semibold flex items-center gap-2">
        <span className="text-base">{riskIcons[res.level as keyof typeof riskIcons]}</span>
        {lang === "en" ? 'Risk' : 'ঝুঁকি'}: {res.level}
      </div>
      <div className="text-xs opacity-80 mt-1">ETCL: {res.hours} hours</div>
      <div className="mt-2 text-xs font-medium">{lang === "en" ? res.summary : translateSummary(res.summary)}</div>
    </div>
  );
}

function translateSummary(s: string) {
  // Minimal translations for demo
  if (s.includes('High risk')) return `উচ্চ ঝুঁকি। ভেজা থেকে রক্ষা করতে অন্দর পরিবেশে রাখুন এবং এয়ারেশনের ব্যাবস্থা নিন।`;
  if (s.includes('Moderate risk')) return `মধ্যম ঝুঁকি। আর্দ্রতা পর্যবেক্ষণ করুন এবং সম্ভব হলে শুকানো ব্যবস্থা নিন।`;
  return `ঝুঁকি কম। সাধারণ সংরক্ষণ পদ্ধতি অব্যাহত রাখুন।`;
}
