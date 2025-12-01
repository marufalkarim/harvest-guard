"use client";

import React, { useState, useRef, useEffect } from "react";
import { chatWithAI } from "../lib/gemini";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
}

export default function AIChat({ lang = "bn" }: { lang?: "en" | "bn" }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: lang === "en" 
        ? "👋 Hello! I'm HarvestGuard AI. I can help you with crop diseases, storage tips, weather advice, and more. How can I assist you today?"
        : "👋 নমস্কার! আমি HarvestGuard AI। আমি আপনাকে ফসলের রোগ, সংরক্ষণের টিপস, আবহাওয়া পরামর্শ এবং আরও অনেক কিছুতে সাহায্য করতে পারি। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startListening = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = lang === 'en' ? 'en-US' : 'bn-BD';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } else {
      alert(lang === 'en' ? 'Voice input is not supported in this browser.' : 'এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়।');
    }
  };

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const aiResponse = await chatWithAI(userMessage.text, conversationHistory);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: lang === "en" 
          ? "Sorry, I'm having trouble responding. Please try again."
          : "দুঃখিত, আমি উত্তর দিতে সমস্যা হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  const quickQuestions = lang === "en" 
    ? [
        "How to prevent rice mold?",
        "Best storage temperature?",
        "Identify pest damage",
        "Weather-based advice"
      ]
    : [
        "ধানের ছাঁচ প্রতিরোধ কীভাবে?",
        "সেরা সংরক্ষণ তাপমাত্রা?",
        "পোকার ক্ষতি চিহ্নিত করুন",
        "আবহাওয়া ভিত্তিক পরামর্শ"
      ];

  return (
    <div className="flex flex-col h-[600px] rounded-xl border-2 border-zinc-200 bg-white shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-4 flex items-center gap-3">
        <div className="text-3xl">🤖</div>
        <div>
          <div className="font-bold text-lg">
            {lang === "en" ? "AI Assistant" : "AI সহায়ক"}
          </div>
          <div className="text-xs text-green-100">
            {lang === "en" ? "Powered by Gemini" : "Gemini দ্বারা চালিত"}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-gradient-to-r from-green-600 to-green-700 text-white"
                  : "bg-white border-2 border-zinc-200 text-zinc-800"
              }`}
            >
              <div className="text-sm whitespace-pre-wrap break-words">{msg.text}</div>
              <div
                className={`text-xs mt-1 ${
                  msg.role === "user" ? "text-green-100" : "text-zinc-400"
                }`}
              >
                {msg.timestamp.toLocaleTimeString(lang === "en" ? "en-US" : "bn-BD", {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-white border-2 border-zinc-200 text-zinc-800 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
                  <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></span>
                  <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></span>
                </div>
                <span className="text-xs text-zinc-500">
                  {lang === "en" ? "AI is thinking..." : "AI চিন্তা করছে..."}
                </span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      {messages.length === 1 && (
        <div className="p-3 bg-white border-t-2 border-zinc-200">
          <div className="text-xs font-semibold text-zinc-600 mb-2">
            {lang === "en" ? "Quick questions:" : "দ্রুত প্রশ্ন:"}
          </div>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => setInput(q)}
                className="text-xs px-3 py-1.5 rounded-full bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all duration-200 hover:scale-105"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={sendMessage} className="p-4 bg-white border-t-2 border-zinc-200">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={startListening}
            className={`rounded-lg px-4 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 ${
              isListening ? "bg-red-500 animate-pulse" : "bg-zinc-500 hover:bg-zinc-600"
            }`}
            title={lang === "en" ? "Voice Input" : "ভয়েস ইনপুট"}
          >
            🎤
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={lang === "en" ? "Ask me anything..." : "আমাকে কিছু জিজ্ঞাসা করুন..."}
            className="flex-1 rounded-lg border-2 border-zinc-200 px-4 py-3 transition-all duration-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-6 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? "..." : "📤"}
          </button>
        </div>
      </form>
    </div>
  );
}
