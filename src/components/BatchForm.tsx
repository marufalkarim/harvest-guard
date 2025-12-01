"use client";

import React, { useEffect, useState } from "react";
import { saveBatch, getFarmers, type Farmer } from "../lib/firestore";
import { useAuth } from "./AuthProvider";

export default function BatchForm({ lang = "bn", farmerId }: { lang?: "en" | "bn"; farmerId?: string }) {
  const { user } = useAuth();
  const [cropType, setCropType] = useState("Paddy/Rice");
  const [estimatedWeight, setEstimatedWeight] = useState("");
  const [harvestDate, setHarvestDate] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [storageType, setStorageType] = useState("Jute Bag Stack");
  const [message, setMessage] = useState("");
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(farmerId ?? null);
  const [farmersError, setFarmersError] = useState<string | null>(null);
  const [farmersLoading, setFarmersLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSelectedFarmerId(farmerId ?? null);
  }, [farmerId]);

  useEffect(() => {
    if (!user?.uid) {
      setFarmers([]);
      setSelectedFarmerId(null);
      return;
    }

    let active = true;
    setFarmersLoading(true);

    getFarmers(user.uid)
      .then(({ farmers: farmerDocs, error }) => {
        if (!active) return;
        if (error) {
          setFarmersError(error);
          setFarmers([]);
          setSelectedFarmerId(null);
          return;
        }
        const sorted = [...farmerDocs].sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
        setFarmers(sorted);
        setFarmersError(null);
        setSelectedFarmerId((prev) => prev ?? sorted[0]?.id ?? null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message = err instanceof Error ? err.message : "Failed to load farmers";
        console.error("loadFarmers error", err);
        setFarmersError(message);
      })
      .finally(() => {
        if (active) setFarmersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.uid]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setMessage(lang === "en" ? "❌ Please login first" : "❌ অনুগ্রহ করে প্রথমে লগইন করুন");
      return;
    }

    if (!selectedFarmerId) {
      setMessage(
        lang === "en"
          ? "❌ Add a farmer profile before saving batches."
          : "❌ ব্যাচ সংরক্ষণের আগে একজন চাষীর প্রোফাইল যুক্ত করুন।"
      );
      return;
    }

    setIsSubmitting(true);

    const batch: Parameters<typeof saveBatch>[0] = {
      uid: user.uid,
      farmerId: selectedFarmerId,
      cropType,
      harvestDate: harvestDate || new Date().toISOString(),
      storageType,
      createdAt: new Date().toISOString(),
      status: "active",
    };

    if (estimatedWeight) {
      batch.estimatedWeightKg = Number(estimatedWeight);
    }
    if (division) {
      batch.division = division;
    }
    if (district) {
      batch.district = district;
    }
    
    const { error } = await saveBatch(batch);
    
    setIsSubmitting(false);

    if (error) {
      setMessage(lang === "en" ? `❌ ${error}` : `❌ ${error}`);
      return;
    }

    setMessage(lang === "en" ? "✅ Batch saved successfully!" : "✅ ব্যাচ সফলভাবে সংরক্ষিত হয়েছে!");
    setEstimatedWeight("");
    setDivision("");
    setDistrict("");
    setTimeout(() => setMessage(""), 3000);
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div className="text-sm font-semibold">{lang === "en" ? "Register Crop Batch" : "ফসল ব্যাচ নিবন্ধন"}</div>

      {farmers.length ? (
        <label className="text-sm font-medium text-zinc-700">
          {lang === "en" ? "Farmer" : "চাষী"}
          <select
            value={selectedFarmerId ?? ""}
            onChange={(event) => setSelectedFarmerId(event.target.value)}
            className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200"
          >
            {farmers.map((farmer) => (
              <option key={farmer.id} value={farmer.id}>
                {farmer.name || farmer.email || farmer.phone || farmer.id}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <div className="rounded-lg border-2 border-dashed border-green-200 bg-green-50/50 px-4 py-3 text-sm text-green-700">
          {user
            ? farmersLoading
              ? lang === "en"
                ? "Loading your farmer profile..."
                : "আপনার চাষীর প্রোফাইল লোড হচ্ছে..."
              : lang === "en"
              ? "No farmer profile found. Register a farmer to attach batches."
              : "কোনো চাষীর প্রোফাইল নেই। ব্যাচ যুক্ত করতে আগে চাষী নিবন্ধন করুন।"
            : lang === "en"
            ? "Please login to manage farmers."
            : "চাষী পরিচালনা করতে লগইন করুন।"}
        </div>
      )}

      {farmersError && <div className="text-sm text-red-600">❌ {farmersError}</div>}

      <label className="text-sm">
        {lang === "en" ? "Crop Type" : "ফসলের ধরন"}
        <select value={cropType} onChange={e => setCropType(e.target.value)} className="mt-1 w-full rounded border px-2 py-2">
          <option>Paddy/Rice</option>
        </select>
      </label>

        <label className="text-sm font-medium text-zinc-700">
          {lang === "en" ? "Estimated Weight (kg)" : "অনুমানিক ওজন (কেজি)"}
          <input value={estimatedWeight} onChange={e => setEstimatedWeight(e.target.value)} className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200" />
      </label>

      <label className="text-sm">
        {lang === "en" ? "Harvest Date" : "কাটার তারিখ"}
        <input value={harvestDate} onChange={e => setHarvestDate(e.target.value)} type="date" className="mt-1 w-full rounded border px-2 py-2" />
      </label>

      <label className="text-sm">
        {lang === "en" ? "Division" : "বিভাগ"}
        <input value={division} onChange={e => setDivision(e.target.value)} className="mt-1 w-full rounded border px-2 py-2" />
      </label>

      <label className="text-sm">
        {lang === "en" ? "District" : "জেলা"}
        <input value={district} onChange={e => setDistrict(e.target.value)} className="mt-1 w-full rounded border px-2 py-2" />
      </label>

      <label className="text-sm">
        {lang === "en" ? "Storage Type" : "সংরক্ষণ ধরণ"}
        <select value={storageType} onChange={e => setStorageType(e.target.value)} className="mt-1 w-full rounded border px-2 py-2">
          <option>Jute Bag Stack</option>
          <option>Silo</option>
          <option>Open Area</option>
        </select>
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting || !selectedFarmerId}
          className="rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-6 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 hover:from-green-700 hover:to-green-800 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
        >
          {isSubmitting
            ? lang === "en"
              ? "Saving..."
              : "সংরক্ষণ হচ্ছে..."
            : lang === "en"
            ? "Save Batch"
            : "ব্যাচ সংরক্ষণ"}
        </button>
        {message && <div className="text-sm font-medium text-green-600 animate-fadeIn">{message}</div>}
      </div>
    </form>
  );
}
