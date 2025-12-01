"use client";

import React, { useEffect, useState } from "react";
import { listenToFarmers, listenToBatchesByFarmer, type Farmer, type Batch } from "../lib/firestore";
import { useAuth } from "./AuthProvider";
import RiskSummary from "./RiskSummary";

export default function Profile({ lang = "bn" }: { lang?: "en" | "bn" }) {
  const { user } = useAuth();
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) {
      setFarmers([]);
      setSelected(null);
      return;
    }

    const unsubscribe = listenToFarmers(
      user.uid,
      (farmerDocs) => {
        setFarmers(farmerDocs);
        setError(null);
        setSelected((prev) => {
          if (prev && farmerDocs.some((farmer) => farmer.id === prev)) {
            return prev;
          }
          return farmerDocs[0]?.id ?? null;
        });
      },
      (message) => {
        setError(message);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [user?.uid]);

  useEffect(() => {
    if (!selected || !user?.uid) {
      setBatches([]);
      return;
    }

    const unsubscribe = listenToBatchesByFarmer(
      selected,
      user.uid,
      (batchDocs) => {
        setBatches(batchDocs);
        setError(null);
      },
      (message) => setError(message)
    );

    return () => {
      unsubscribe();
    };
  }, [selected, user?.uid]);

  const selectedFarmer = farmers.find(f => f.id === selected);

  return (
    <div className="grid gap-5">
      {/* Farmer Selection */}
      <div className="rounded-xl border-2 border-green-100 p-4 md:p-5 bg-gradient-to-br from-green-50 to-white">
        <div className="text-sm md:text-base font-semibold text-green-800 mb-3">{lang === "en" ? "Farmers" : "চাষীরা"}</div>
        <div className="flex gap-2 overflow-auto pb-2">
          {farmers.length ? (
            farmers.map(f => (
              <button 
                key={f.id} 
                onClick={() => setSelected(f.id)} 
                className={`rounded-lg border-2 px-4 py-2.5 text-sm md:text-base font-medium transition-all duration-300 hover:scale-105 whitespace-nowrap ${selected === f.id ? 'bg-green-600 text-white border-green-600 shadow-md' : 'bg-white border-green-200 text-green-700 hover:border-green-400'}`}
              >
                {f.name}
              </button>
            ))
          ) : (
            <div className="text-sm text-zinc-500">{lang === "en" ? "No farmers yet. Register to get started!" : "কোনো চাষী নেই। শুরু করতে নিবন্ধন করুন!"}</div>
          )}
        </div>
      </div>

      {/* Farmer Details Card */}
      {selectedFarmer && (
        <div className="rounded-xl border-2 border-blue-100 p-4 md:p-5 bg-gradient-to-br from-blue-50 to-white animate-fadeIn">
          <div className="text-sm md:text-base font-semibold text-blue-800 mb-2">{lang === "en" ? "Farmer Details" : "চাষীর বিবরণ"}</div>
          <div className="grid gap-2 text-sm">
            <div><span className="font-medium">📧</span> {selectedFarmer.email || "N/A"}</div>
            <div><span className="font-medium">📱</span> {selectedFarmer.phone || "N/A"}</div>
            <div><span className="font-medium">🌐</span> {selectedFarmer.preferredLang === "bn" ? "বাংলা" : "English"}</div>
            <div className="flex gap-2 mt-2">
              {selectedFarmer.badges?.map((badge: string, idx: number) => (
                <span key={idx} className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">🏆 {badge}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Batches List */}
      <div className="rounded-xl border-2 border-green-100 p-4 md:p-5 bg-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm md:text-base font-semibold text-green-800">{lang === "en" ? "Crop Batches" : "ফসল ব্যাচসমূহ"}</div>
            <div className="text-xs text-zinc-500 mt-1">{batches.length} {lang === "en" ? "items" : "আইটেম"}</div>
          </div>
          {error && <span className="text-xs text-red-600">❌ {error}</span>}
        </div>

        <div className="grid gap-3 md:gap-4">
          {batches.length ? (
            batches.map(b => (
              <div key={b.id} className="rounded-lg border-2 border-green-100 bg-gradient-to-br from-green-50 to-white p-3 md:p-4 text-sm transition-all duration-300 hover:shadow-md hover:border-green-300">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="font-semibold text-green-800 text-base md:text-lg">{b.cropType} • {b.estimatedWeightKg ?? "-"}kg</div>
                    <div className="text-xs md:text-sm text-zinc-600 mt-1">
                      📍 {b.division} / {b.district}
                    </div>
                    <div className="text-xs text-zinc-500 mt-1">
                      📅 {new Date(b.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-xs bg-white px-3 py-1.5 rounded-full border border-green-200 font-medium whitespace-nowrap">
                    {b.storageType}
                  </div>
                </div>
                <div>
                  <RiskSummary location={b.district} storageType={b.storageType} lang={lang} />
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-zinc-500">
              <div className="text-4xl mb-2">📦</div>
              <div className="text-sm">{lang === "en" ? "No batches registered yet" : "এখনো কোনো ব্যাচ নিবন্ধিত নেই"}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
