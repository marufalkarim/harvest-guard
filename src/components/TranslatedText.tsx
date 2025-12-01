"use client";

import type { ReactNode } from "react";

interface TranslatedTextProps {
  text: string;
  lang: "en" | "bn";
  fallback?: string;
  className?: string;
  children?: ReactNode;
}

export default function TranslatedText({
  text,
  lang,
  fallback,
  className,
}: TranslatedTextProps) {
  const content = lang === "en" ? text : fallback ?? text;
  return <span className={className}>{content}</span>;
}
