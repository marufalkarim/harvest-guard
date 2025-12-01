"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthProvider";
import { listenToBatches, type Batch } from "../lib/firestore";
import RiskMap from "@/components/RiskMap";

function calculateDaysSince(dateString?: string) {
  if (!dateString) return null;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return null;
  const diffMs = Date.now() - parsed.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

export default function Dashboard({ lang = "bn" }: { lang?: "en" | "bn" }) {
  const { user, loading: authLoading } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user?.uid) {
      setBatches([]);
      return;
    }

    setLoading(true);
    const unsubscribe = listenToBatches(
      user.uid,
      (data) => {
        setBatches(data);
        setError(null);
        setLoading(false);
      },
      (message) => {
        setError(message);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [authLoading, user?.uid]);

  const stats = useMemo(() => {
    if (!batches.length) {
      return {
        total: 0,
        active: 0,
        completed: 0,
        avgWeight: 0,
        openStorageCount: 0,
        overdueCount: 0,
        avgDaysSinceHarvest: 0,
      };
    }

    const total = batches.length;
    const active = batches.filter((b) => b.status !== "completed").length;
    const completed = total - active;
    const totalWeight = batches.reduce((sum, batch) => sum + (batch.estimatedWeightKg ?? 0), 0);
    const avgWeight = total ? Math.round((totalWeight / total) * 10) / 10 : 0;
    const openStorageCount = batches.filter((b) => b.storageType === "Open Area").length;
    const overdueCount = batches.filter((b) => {
      const days = calculateDaysSince(b.harvestDate);
      return typeof days === "number" && days > 5 && (b.storageType === "Open Area" || b.storageType === "Jute Bag Stack");
    }).length;
    const avgDaysSinceHarvest = (() => {
      const days = batches
        .map((b) => calculateDaysSince(b.harvestDate))
        .filter((d): d is number => typeof d === "number");
      if (!days.length) return 0;
      return Math.round((days.reduce((sum, d) => sum + d, 0) / days.length) * 10) / 10;
    })();

    return { total, active, completed, avgWeight, openStorageCount, overdueCount, avgDaysSinceHarvest };
  }, [batches]);

  const recentBatches = useMemo(() => {
    return [...batches]
      .sort((a, b) => {
        const aDate = new Date(a.createdAt ?? 0).getTime();
        const bDate = new Date(b.createdAt ?? 0).getTime();
        return bDate - aDate;
      })
      .slice(0, 4);
  }, [batches]);

  const insightBullets = useMemo(() => {
    const bullets: string[] = [];
    if (!batches.length) {
      bullets.push(
        lang === "en"
          ? "No crop batches registered yet. Add your first batch to unlock analytics."
          : "এখনও কোনও ফসল ব্যাচ নিবন্ধিত নেই। বিশ্লেষণ দেখতে প্রথম ব্যাচ যোগ করুন।"
      );
      return bullets;
    }

    if (stats.openStorageCount > 0) {
      bullets.push(
        lang === "en"
          ? `${stats.openStorageCount} batch(es) stored in open areas – schedule immediate ventilation checks.`
          : `${stats.openStorageCount}টি ব্যাচ খোলা জায়গায় রাখা হয়েছে – দ্রুত বাতাস চলাচল পরীক্ষা করুন।`
      );
    }

    if (stats.overdueCount > 0) {
      bullets.push(
        lang === "en"
          ? `${stats.overdueCount} batch(es) need moisture inspection (harvested 5+ days ago).`
          : `${stats.overdueCount}টি ব্যাচের আর্দ্রতা পরীক্ষা প্রয়োজন (৫ দিনের বেশি আগে কাটার হয়েছে)।`
      );
    }

    if (stats.avgWeight > 0) {
      bullets.push(
        lang === "en"
          ? `Average stored weight is ${stats.avgWeight} kg per batch – plan storage space accordingly.`
          : `প্রতি ব্যাচে গড়ে ${stats.avgWeight} কেজি সংরক্ষণ হচ্ছে – সেই অনুযায়ী স্থান পরিকল্পনা করুন।`
      );
    }

    if (stats.avgDaysSinceHarvest > 0) {
      bullets.push(
        lang === "en"
          ? `Batches are on average ${stats.avgDaysSinceHarvest} day(s) old – rotate stock to keep grains fresh.`
          : `ব্যাচের গড় বয়স ${stats.avgDaysSinceHarvest} দিন – শস্য সতেজ রাখতে মজুত ঘুরিয়ে নিন।`
      );
    }

    return bullets;
  }, [batches.length, lang, stats.avgDaysSinceHarvest, stats.avgWeight, stats.openStorageCount, stats.overdueCount]);

  if (authLoading) {
    return <div className="text-sm text-zinc-500 animate-pulse">{lang === "en" ? "Loading dashboard..." : "ড্যাশবোর্ড লোড হচ্ছে..."}</div>;
  }

  if (!user) {
    return (
      <div className="rounded-lg border-2 border-dashed border-green-300 bg-green-50 p-6 text-center text-sm">
        {lang === "en" ? "Please log in to view your smart dashboard." : "আপনার স্মার্ট ড্যাশবোর্ড দেখতে লগ ইন করুন।"}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={lang === "en" ? "Total Batches" : "মোট ব্যাচ"}
          value={stats.total}
          highlight="🌾"
          subtitle={lang === "en" ? "Across all farmers" : "সমস্ত চাষী মিলিয়ে"}
        />
        <StatCard
          title={lang === "en" ? "Active" : "সক্রিয়"}
          value={stats.active}
          highlight="⚙️"
          subtitle={lang === "en" ? "Currently monitored" : "বর্তমানে পর্যবেক্ষণে"}
        />
        <StatCard
          title={lang === "en" ? "Average Weight" : "গড় ওজন"}
          value={`${stats.avgWeight} kg`}
          highlight="⚖️"
          subtitle={lang === "en" ? "Per batch" : "প্রতি ব্যাচ"}
        />
        <StatCard
          title={lang === "en" ? "Open Storage" : "খোলা সংরক্ষণ"}
          value={stats.openStorageCount}
          highlight="🌬️"
          subtitle={lang === "en" ? "Requires ventilation" : "বায়ু চলাচল প্রয়োজন"}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="rounded-3xl border border-green-100/80 bg-white/90 p-5 sm:p-6 shadow-sm backdrop-blur">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-green-800">
            <span>📊</span>
            {lang === "en" ? "Actionable Insights" : "কার্যকরী ইনসাইট"}
          </h3>
          <div className="min-h-[120px]">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                <span className="animate-pulse">
                  {lang === "en" ? "Analysing batches..." : "ব্যাচ বিশ্লেষণ হচ্ছে..."}
                </span>
              </div>
            ) : (
              <ul className="space-y-2 text-sm text-zinc-700">
                {insightBullets.map((bullet, idx) => (
                  <li key={idx} className="flex gap-3 rounded-2xl border border-green-100/60 bg-green-50/30 px-3 py-2">
                    <span className="mt-1 text-green-500">•</span>
                    <span>{bullet}</span>
                  </li>
                ))}
                {!insightBullets.length && (
                  <li className="rounded-2xl border border-dashed border-green-200 px-3 py-4 text-center text-sm text-zinc-500">
                    {lang === "en" ? "No insights to display yet." : "এখনও কোনো ইনসাইট নেই।"}
                  </li>
                )}
              </ul>
            )}
          </div>
          {error && <div className="mt-3 text-sm text-red-600">❌ {error}</div>}
        </div>

        <div className="rounded-3xl border border-blue-100/80 bg-white/90 p-5 sm:p-6 shadow-sm backdrop-blur">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-blue-800">
            <span>🕒</span>
            {lang === "en" ? "Recent Activity" : "সাম্প্রতিক কার্যক্রম"}
          </h3>
          {recentBatches.length ? (
            <div className="space-y-3">
              {recentBatches.map((batch) => (
                <article key={batch.id} className="rounded-2xl border border-blue-100/70 bg-blue-50/40 px-4 py-3 text-sm shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold text-blue-900">{batch.cropType}</div>
                    <div className="text-xs text-blue-700">
                      {batch.createdAt
                        ? new Date(batch.createdAt).toLocaleDateString(lang === "en" ? "en-GB" : "bn-BD", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : lang === "en"
                        ? "Pending sync"
                        : "সিঙ্ক বাকি"}
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-zinc-600">
                    <span>{lang === "en" ? `Weight: ${batch.estimatedWeightKg ?? "–"} kg` : `ওজন: ${batch.estimatedWeightKg ?? "–"} কেজি`}</span>
                    {batch.storageType && <span>{batch.storageType}</span>}
                    {batch.district && <span>{batch.district}</span>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-sm text-zinc-500">
              {lang === "en" ? "No recent batches found." : "কোনো সাম্প্রতিক ব্যাচ নেই।"}
            </div>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-amber-200 bg-white/90 p-5 sm:p-6 shadow-sm backdrop-blur">
        <h3 className="mb-4 flex flex-wrap items-center gap-3 text-lg font-semibold text-amber-800">
          <span>🗺️</span>
          {lang === "en" ? "Regional Risk Radar" : "আঞ্চলিক ঝুঁকি মানচিত্র"}
        </h3>
        <p className="mb-5 max-w-2xl text-sm text-zinc-600">
          {lang === "en"
            ? "Tap a marker to analyse live weather risk for that district."
            : "যে জেলার মার্কার নির্বাচন করবেন সেখানে লাইভ আবহাওয়া ঝুঁকি বিশ্লেষণ পাবেন।"}
        </p>
        <div className="rounded-3xl border border-amber-100/80 bg-amber-50/30 p-3 sm:p-4">
          <RiskMap lang={lang} />
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  highlight,
  subtitle,
}: {
  title: string;
  value: string | number;
  highlight: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-3xl border border-green-100 bg-white/90 p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-center justify-between gap-4">
        <div className="text-2xl">{highlight}</div>
        <div className="text-2xl font-bold text-green-700">{value}</div>
      </div>
      <div className="mt-2 text-sm font-semibold text-zinc-800">{title}</div>
      <div className="text-xs text-zinc-500">{subtitle}</div>
    </div>
  );
}
