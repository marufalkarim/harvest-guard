export async function translateText(text: string, targetLang: string, sourceLang = "en"): Promise<string> {
  if (!text) return "";
  if (targetLang === sourceLang) return text;
  return text;
}

export async function translateBulk(texts: string[], targetLang: string, sourceLang = "en"): Promise<string[]> {
  if (targetLang === sourceLang) {
    return texts;
  }
  return texts;
}
