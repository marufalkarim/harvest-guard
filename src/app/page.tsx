"use client";

import { useState } from "react";
import Landing from "../components/Landing";
import RegisterForm from "../components/RegisterForm";
import BatchForm from "../components/BatchForm";
import Profile from "../components/Profile";
import HealthScanner from "../components/HealthScanner";
import WeatherWidget from "../components/WeatherWidget";
import LoginModal from "../components/LoginModal";
import AIChat from "../components/AIChat";
import Dashboard from "../components/Dashboard";
import { useAuth } from "../components/AuthProvider";
import { signOut } from "../lib/auth";

type Tab = "home" | "dashboard" | "batches" | "profile" | "scanner" | "weather" | "aichat";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [lang, setLang] = useState<"en" | "bn">("bn");
  const { user, loading } = useAuth();

  async function handleLogout() {
    await signOut();
  }

  const tabs: Array<{ id: Tab; icon: string; label: string; bnLabel: string }> = [
    { id: "home", icon: "🏠", label: "Home", bnLabel: "হোম" },
    { id: "dashboard", icon: "📈", label: "Dashboard", bnLabel: "ড্যাশবোর্ড" },
    { id: "batches", icon: "📦", label: "Batches", bnLabel: "ব্যাচ" },
    { id: "profile", icon: "👤", label: "Profile", bnLabel: "প্রোফাইল" },
    { id: "weather", icon: "🌤️", label: "Weather", bnLabel: "আবহাওয়া" },
    { id: "scanner", icon: "📸", label: "Scanner", bnLabel: "স্ক্যানার" },
    { id: "aichat", icon: "🤖", label: "AI Chat", bnLabel: "AI চ্যাট" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 font-sans text-zinc-900 pb-20 md:pb-4">
      <header className="w-full border-b bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm transition-all duration-300">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center text-white font-bold text-base md:text-lg shadow-md">🌾</div>
            <div className="text-base md:text-lg font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">HarvestGuard</div>
          </div>
          <div className="flex items-center gap-2">
            {user && !loading && (
              <div className="hidden md:flex items-center gap-2 text-sm text-zinc-700">
                <span className="font-medium">{user.email}</span>
              </div>
            )}
            <button
              onClick={() => setLang(lang === "en" ? "bn" : "en")}
              className="rounded-lg border-2 border-green-600 px-3 md:px-4 py-2 text-xs md:text-sm font-semibold text-green-600 transition-all duration-300 hover:bg-green-50 hover:scale-105 active:scale-95"
            >
              {lang === "en" ? "EN" : "বাংলা"}
            </button>
            {user ? (
              <button
                onClick={handleLogout}
                className="rounded-lg bg-gradient-to-r from-red-600 to-red-700 px-3 md:px-4 py-2 text-xs md:text-sm font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95"
              >
                {lang === "en" ? "Logout" : "প্রস্থান"}
              </button>
            ) : (
              <>
                <button
                  onClick={() => setShowLogin(true)}
                  className="rounded-lg border-2 border-green-600 px-3 md:px-4 py-2 text-xs md:text-sm font-semibold text-green-600 transition-all duration-300 hover:bg-green-50 hover:scale-105 active:scale-95"
                >
                  {lang === "en" ? "Login" : "লগইন"}
                </button>
                <button
                  onClick={() => {
                    setShowRegister(true);
                    setActiveTab("home");
                  }}
                  className="rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-3 md:px-4 py-2 text-xs md:text-sm font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 hover:from-green-700 hover:to-green-800"
                >
                  {lang === "en" ? "Register" : "নিবন্ধন"}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Desktop Tabs */}
      <nav className="hidden md:block w-full border-b bg-white/60 backdrop-blur-sm sticky top-[73px] z-40">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all duration-300 border-b-2 ${
                  activeTab === tab.id
                    ? "border-green-600 text-green-700 bg-green-50"
                    : "border-transparent text-zinc-600 hover:text-green-600 hover:bg-green-50/50"
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                {lang === "en" ? tab.label : tab.bnLabel}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl p-4 md:p-6">
        {/* Home Tab */}
        {activeTab === "home" && (
          <div className="animate-fadeIn">
            <Landing lang={lang} onGetStarted={() => setShowRegister(true)} />
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="animate-fadeIn">
            <div className="rounded-xl bg-white p-5 md:p-6 shadow-lg border border-green-100">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-green-800">
                {lang === "en" ? "Smart Farmer Dashboard" : "স্মার্ট কৃষক ড্যাশবোর্ড"}
              </h2>
              <Dashboard lang={lang} />
            </div>
          </div>
        )}

        {/* Batches Tab */}
        {activeTab === "batches" && (
          <div className="animate-fadeIn">
            <div className="rounded-xl bg-white p-5 md:p-6 shadow-lg border border-green-100">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-green-800">
                {lang === "en" ? "Crop Batch Management" : "ফসল ব্যাচ ব্যবস্থাপনা"}
              </h2>
              <BatchForm lang={lang} />
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="animate-fadeIn">
            <div className="rounded-xl bg-white p-5 md:p-6 shadow-lg border border-green-100">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-green-800">
                {lang === "en" ? "Farmer Profiles & Batches" : "চাষী প্রোফাইল ও ব্যাচসমূহ"}
              </h2>
              <Profile lang={lang} />
            </div>
          </div>
        )}

        {/* Weather Tab */}
        {activeTab === "weather" && (
          <div className="animate-fadeIn">
            <div className="rounded-xl bg-white p-5 md:p-6 shadow-lg border border-green-100">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-blue-800">
                {lang === "en" ? "Weather Forecast & Advisories" : "আবহাওয়া পূর্বাভাস ও পরামর্শ"}
              </h2>
              <div className="max-w-2xl">
                <WeatherWidget location="Dhaka" lang={lang} />
              </div>
            </div>
          </div>
        )}

        {/* Scanner Tab */}
        {activeTab === "scanner" && (
          <div className="animate-fadeIn">
            <div className="rounded-xl bg-white p-5 md:p-6 shadow-lg border border-green-100">
              <HealthScanner lang={lang} />
            </div>
          </div>
        )}

        {/* AI Chat Tab */}
        {activeTab === "aichat" && (
          <div className="animate-fadeIn">
            <div className="rounded-xl bg-white p-5 md:p-6 shadow-lg border border-green-100">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-green-800">
                {lang === "en" ? "🤖 AI Agricultural Assistant" : "🤖 AI কৃষি সহায়ক"}
              </h2>
              <AIChat lang={lang} />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 border-t shadow-lg z-50 backdrop-blur">
        <div className="flex items-center gap-2 overflow-x-auto px-3 py-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-w-[72px] flex-col items-center gap-1 rounded-2xl px-3 py-2 text-[11px] font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-green-100 text-green-700 shadow-sm"
                    : "text-zinc-500 hover:bg-green-50 hover:text-green-600"
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="truncate">
                  {lang === "en" ? tab.label : tab.bnLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {showRegister && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fadeIn"
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl bg-white p-6 md:p-8 shadow-2xl animate-popUp"
          >
            <button
              type="button"
              onClick={() => setShowRegister(false)}
              className="absolute right-4 top-4 text-2xl text-zinc-400 transition-colors duration-200 hover:text-zinc-600"
              aria-label={lang === "en" ? "Close registration" : "নিবন্ধন বন্ধ করুন"}
            >
              ×
            </button>
            <RegisterForm onClose={() => setShowRegister(false)} lang={lang} />
          </div>
        </div>
      )}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} lang={lang} />}
    </div>
  );
}
