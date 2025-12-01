import { GoogleGenerativeAI } from "@google/generative-ai";
import type { CurrentWeather } from "./weather";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function analyzeCropImage(base64Image: string): Promise<{
  status: "healthy" | "diseased" | "uncertain";
  disease?: string;
  confidence: number;
  recommendations: string[];
  summary: string;
}> {
  try {
    // Using specific version to avoid alias resolution issues
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are an agricultural AI expert analyzing crop health images for farmers in Bangladesh.

Analyze this crop image and provide:
1. Health status (healthy/diseased/uncertain)
2. If diseased, identify the specific disease or issue
3. Confidence level (0-100)
4. 3-5 specific, actionable recommendations in simple language
5. A brief summary for farmers

Format your response as JSON:
{
  "status": "healthy" | "diseased" | "uncertain",
  "disease": "name of disease if applicable",
  "confidence": 85,
  "recommendations": ["recommendation 1", "recommendation 2", ...],
  "summary": "brief summary in simple language"
}`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Image,
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const analysis = JSON.parse(jsonMatch[0]);
      return analysis;
    }

    throw new Error("Failed to parse AI response");
  } catch (error) {
    console.error("Gemini API error:", error);
    return {
      status: "uncertain",
      confidence: 0,
      recommendations: [
        "Unable to analyze image at this time",
        "Please try again with a clearer photo",
        "Ensure good lighting and focus on the crop"
      ],
      summary: "Analysis failed. Please try again.",
    };
  }
}

export async function chatWithAI(message: string, conversationHistory: Array<{ role: string; text: string }>): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const systemPrompt = `You are HarvestGuard AI, an agricultural assistant for farmers in Bangladesh. 
You help with:
- Crop disease diagnosis and treatment
- Post-harvest storage best practices
- Weather-based farming advice
- Risk mitigation strategies
- Pest and disease management

Provide practical, actionable advice in simple language. Be concise but helpful.
If asked in Bangla, respond in Bangla. Otherwise use English.`;

    // Build conversation context
    const conversationText = conversationHistory
      .map((msg) => `${msg.role === "user" ? "Farmer" : "Assistant"}: ${msg.text}`)
      .join("\n");

    const fullPrompt = `${systemPrompt}\n\nConversation history:\n${conversationText}\n\nFarmer: ${message}\n\nAssistant:`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini chat error:", error);
    return "I'm having trouble connecting right now. Please try again in a moment.";
  }
}

export type WeatherRiskInsight = {
  riskLevel: "Low" | "Moderate" | "High" | "Critical";
  summary: string;
  alerts: string[];
  recommendations: string[];
};

export async function generateWeatherRiskInsight(
  location: string,
  weather: CurrentWeather,
  context?: { cropType?: string; storageType?: string }
): Promise<WeatherRiskInsight> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const payload = {
      location,
      weather,
      cropType: context?.cropType ?? "Paddy",
      storageType: context?.storageType ?? "Jute Bag Stack",
    };

    const prompt = `You are HarvestGuard AI analysing live weather risk for farmers in Bangladesh.

Input data:
${JSON.stringify(payload, null, 2)}

Return a concise JSON object with fields:
{
  "riskLevel": "Low" | "Moderate" | "High" | "Critical",
  "summary": "Short explanation for farmers",
  "alerts": ["Bullet point risk alerts"],
  "recommendations": ["Actionable next steps"]
}

Keep the language simple and focus on moisture, heat, rain and storage implications. Mention specific actions farmers should take within the next 24-48 hours.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        riskLevel: parsed.riskLevel ?? "Moderate",
        summary: parsed.summary ?? "Monitor conditions closely.",
        alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      };
    }

    throw new Error("Failed to parse Gemini weather insight");
  } catch (error) {
    console.error("Gemini weather insight error", error);
    return {
      riskLevel: "Moderate",
      summary: "Unable to analyse current weather risk. Use manual checks for moisture and ventilation.",
      alerts: ["Fallback risk summary. Check storage conditions manually."],
      recommendations: [
        "Inspect grain moisture and look for condensation",
        "Ensure ventilation in storage areas",
        "Re-run analysis when connectivity improves",
      ],
    };
  }
}
