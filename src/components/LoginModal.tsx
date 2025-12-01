"use client";

import React, { useState } from "react";
import { signIn } from "../lib/auth";

export default function LoginModal({ 
  onClose, 
  lang = "bn" 
}: { 
  onClose: () => void; 
  lang?: "en" | "bn";
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { user, error } = await signIn(email, password);

    if (error) {
      setMessage(lang === "en" ? `❌ ${error}` : `❌ ${error}`);
      setLoading(false);
      return;
    }

    if (user) {
      setMessage(lang === "en" ? "✅ Login successful!" : "✅ সফলভাবে লগইন হয়েছে!");
      setTimeout(() => {
        onClose();
      }, 1000);
    }
    
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-2xl animate-slideDown">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-green-800">
            {lang === "en" ? "Login" : "লগইন"}
          </h3>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-700 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleLogin} className="grid gap-4">
          <label className="text-sm font-medium text-zinc-700">
            {lang === "en" ? "Email" : "ইমেইল"}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200"
              required
            />
          </label>

          <label className="text-sm font-medium text-zinc-700">
            {lang === "en" ? "Password" : "পাসওয়ার্ড"}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200"
              required
            />
          </label>

          {message && (
            <div className="text-sm font-medium animate-fadeIn">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-6 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading
              ? lang === "en"
                ? "Logging in..."
                : "লগইন হচ্ছে..."
              : lang === "en"
              ? "Login"
              : "লগইন"}
          </button>
        </form>
      </div>
    </div>
  );
}
