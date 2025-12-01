"use client";

import React from "react";

export default function Landing({
  lang = "bn",
  onGetStarted,
}: {
  lang?: "en" | "bn";
  onGetStarted?: () => void;
}) {
  return (
    <section className="rounded-3xl bg-white/90 p-6 sm:p-10 shadow-lg transition-all duration-300 hover:shadow-xl animate-fadeIn overflow-hidden">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-100/80 px-4 py-1 text-xs font-semibold text-green-700">
              🌱 {lang === "en" ? "Built for busy field days" : "ফিল্ড কাজের জন্য তৈরি"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-green-800 bg-clip-text text-transparent leading-tight">
            {lang === "en" ? "Reduce Food Loss in Bangladesh" : "বাংলাদেশে খাদ্য ক্ষতি কমানো"}
            </h2>
            <p className="text-base sm:text-lg text-zinc-700 leading-relaxed max-w-xl">
              {lang === "en" ? (
                <>Every year millions of tonnes of staple crops are lost. HarvestGuard gives farmers live warnings, clear next steps, and tools to keep grain safe without slowing down the workday.</>
              ) : (
                <>প্রতি বছর লক্ষ লক্ষ টন খাদ্য নষ্ট হয়। HarvestGuard কৃষকদের লাইভ সতর্কতা, স্পষ্ট পদক্ষেপ ও ফসল রক্ষা করার সহজ টুল দেয়—কাজের গতি কমানো ছাড়াই।</>
              )}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-3 text-sm sm:text-base text-white font-semibold shadow-md transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-95"
            >
              {lang === "en" ? "Get Started" : "শুরু করুন"}
            </button>
            <a
              className="inline-flex items-center justify-center rounded-full border border-green-500 px-8 py-3 text-sm sm:text-base font-semibold text-green-600 transition-all duration-300 hover:bg-green-50 hover:scale-[1.02] active:scale-95"
              href="#features"
            >
              {lang === "en" ? "How it works" : "কিভাবে কাজ করে"}
            </a>
          </div>
        </div>

        <div className="relative mx-auto flex h-full w-full max-w-xs items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-100 via-white to-green-50 p-6 shadow-inner">
          <svg viewBox="0 0 200 200" className="h-full w-full">
            <defs>
              <linearGradient id="g" x1="0" x2="1">
                <stop offset="0%" stopColor="#16a34a" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
            </defs>
            <rect x="10" y="10" width="180" height="180" rx="20" fill="#f7fff7" stroke="#e6f4ea" />
            <g transform="translate(20,30)">
              <circle cx="20" cy="20" r="14" fill="url(#g)" />
              <text x="48" y="25" fontSize="10">Data</text>

              <rect x="0" y="48" width="120" height="10" rx="4" fill="#fde68a" />
              <text x="48" y="56" fontSize="10">Warning</text>

              <rect x="0" y="72" width="140" height="10" rx="4" fill="#60a5fa" />
              <text x="48" y="80" fontSize="10">Action</text>

              <rect x="0" y="96" width="100" height="10" rx="4" fill="#fca5a5" />
              <text x="48" y="104" fontSize="10">Saved</text>
            </g>
          </svg>
        </div>
      </div>

      <div
        id="features"
        className="mt-10 flex snap-x gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible"
      >
        {[{
          emoji: "🌤️",
          title: lang === "en" ? "Weather" : "আবহাওয়া",
          description: lang === "en" ? "Local forecast & advisories" : "স্থানীয় পূর্বাভাস ও পরামর্শ",
          delay: "300ms"
        }, {
          emoji: "⚠️",
          title: lang === "en" ? "Risk" : "ঝুঁকি",
          description: lang === "en" ? "ETCL & mold alerts" : "ETCL ও ছাঁচ সতর্কতা",
          delay: "400ms"
        }, {
          emoji: "📸",
          title: lang === "en" ? "Scan" : "স্ক্যান",
          description: lang === "en" ? "Quick photo health checks" : "দ্রুত ছবি স্বাস্থ্য পরীক্ষা",
          delay: "500ms"
        }].map((item, index) => (
          <div
            key={item.title}
            className="min-w-[220px] flex-1 snap-center rounded-2xl border border-green-100 bg-gradient-to-br from-white via-green-50/50 to-white p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:min-w-0"
            style={{ animationDelay: item.delay }}
          >
            <div className="mb-3 text-3xl">{item.emoji}</div>
            <div className="text-sm font-semibold text-green-800">{item.title}</div>
            <div className="mt-2 text-xs text-zinc-600 leading-relaxed">{item.description}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
