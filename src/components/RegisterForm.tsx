"use client";

import React, { useState } from "react";
import { signUp, getCurrentUser } from "../lib/auth";
import { saveFarmer, getFarmers, exportFarmersCSV, exportFarmersJSON } from "../lib/firestore";

export default function RegisterForm({
  onClose,
  lang = "bn",
}: {
  onClose?: () => void;
  lang?: "en" | "bn";
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [preferredLang, setPreferredLang] = useState<"en" | "bn">("bn");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    
    if (!email || !password) {
      setMessage(lang === "en" ? "❌ Email and password required" : "❌ ইমেইল এবং পাসওয়ার্ড প্রয়োজন");
      return;
    }

    // Sign up with Firebase Auth
    const { user, error: authError } = await signUp(email, password);
    
    if (authError) {
      setMessage(lang === "en" ? `❌ ${authError}` : `❌ ${authError}`);
      return;
    }

    if (!user) {
      setMessage(lang === "en" ? "❌ Registration failed" : "❌ নিবন্ধন ব্যর্থ হয়েছে");
      return;
    }

    // Save farmer profile to Firestore
    const farmer = {
      uid: user.uid,
      name,
      email,
      phone,
      preferredLang,
      createdAt: new Date().toISOString(),
      badges: ["Registered"],
    };
    
    const { error: dbError } = await saveFarmer(farmer);
    
    if (dbError) {
      setMessage(lang === "en" ? `❌ ${dbError}` : `❌ ${dbError}`);
      return;
    }

    setMessage(lang === "en" ? "✅ Registered successfully!" : "✅ সফলভাবে নিবন্ধিত হয়েছে!");
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setTimeout(() => setMessage(""), 3000);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{lang === "en" ? "Farmer Registration" : "চাষী নিবন্ধন"}</h3>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              const { farmers } = await getFarmers();
              exportFarmersCSV(farmers);
            }}
            className="rounded border px-3 py-1 text-sm hover:bg-green-50"
          >
            CSV
          </button>
          <button
            onClick={async () => {
              const { farmers } = await getFarmers();
              exportFarmersJSON(farmers);
            }}
            className="rounded border px-3 py-1 text-sm hover:bg-green-50"
          >
            JSON
          </button>
          <button onClick={onClose} className="rounded border px-3 py-1 text-sm">
            {lang === "en" ? "Close" : "বন্ধ করুন"}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        <label className="text-sm font-medium text-zinc-700">
          {lang === "en" ? "Name" : "নাম"}
          <input value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200" required />
        </label>

        <label className="text-sm font-medium text-zinc-700">
          {lang === "en" ? "Email" : "ইমেইল"}
          <input value={email} onChange={e => setEmail(e.target.value)} type="email" className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200" />
        </label>

        <label className="text-sm font-medium text-zinc-700">
          {lang === "en" ? "Phone" : "ফোন"}
          <input value={phone} onChange={e => setPhone(e.target.value)} className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200" />
        </label>

        <label className="text-sm font-medium text-zinc-700">
          {lang === "en" ? "Password" : "পাসওয়ার্ড"}
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200" />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={preferredLang === "bn"} onChange={() => setPreferredLang(preferredLang === "bn" ? "en" : "bn")} />
          {lang === "en" ? "Prefer Bangla" : "বাংলা পছন্দ"}
        </label>

        <div className="flex items-center gap-3">
          <button type="submit" className="rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-6 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 hover:from-green-700 hover:to-green-800">
            {lang === "en" ? "Register" : "নিবন্ধন"}
          </button>
          {message && <div className="text-sm font-medium text-green-600 animate-fadeIn">{message}</div>}
        </div>
      </form>
    </div>
  );
}
