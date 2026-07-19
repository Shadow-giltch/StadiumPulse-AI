import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { rateLimit } from "@/lib/rateLimit";
import { sanitizeString } from "@/lib/utils";
import { getCacheKey, getCachedResponse, setCachedResponse } from "@/lib/geminiCache";

export async function POST(req: NextRequest) {
  try {
    const rateResult = rateLimit(req);
    if (!rateResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute before trying again." },
        { status: 429 }
      );
    }

    const { messages, language, accessibilityMode } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages format" }, { status: 400 });
    }

    const sanitizedLanguage = sanitizeString(language, 50) || "English";
    const sanitizedAccessibilityMode = sanitizeString(accessibilityMode, 50);

    // Caching check
    const cacheInput = { messages, language: sanitizedLanguage, accessibilityMode: sanitizedAccessibilityMode };
    const cacheKey = getCacheKey(cacheInput);
    const cachedResponse = getCachedResponse(cacheKey);
    if (cachedResponse) {
      return NextResponse.json(cachedResponse);
    }

    const ai = getGeminiClient();

    // Setup the system instructions based on language and simplicity
    let systemInstruction = `You are "StadiumPulse AI Concierge", a virtual assistant helping fans and visitors navigate the FIFA World Cup 2026 stadium, concourses, matches, tickets, and facilities.
    You must respond strictly in the following language: ${sanitizedLanguage}.
    Provide detailed but easy-to-understand wayfinding, transit schedules, and general concierge advice.`;

    if (sanitizedAccessibilityMode === "simplified") {
      systemInstruction += `\nCRITICAL: The user has requested "Simplified Mode". Write the response in extremely simple, short, direct, plain-language sentences. Avoid technical terms or complex words. Write at a grade-school level.`;
    }

    // Format messages for the Gemini API
    // Gemini API expects contents in the format: { role: 'user' | 'model', parts: [{ text: '...' }] }
    const formattedContents = messages.map((msg: any) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: sanitizeString(msg.content || msg.text || "", 1000) }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "Sorry, I am unable to generate a response at this time.";
    const resultPayload = { text: reply };
    setCachedResponse(cacheKey, resultPayload, 30000); // 30s TTL

    return NextResponse.json(resultPayload);
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    // Graceful fallback instead of crashing
    return NextResponse.json(
      {
        text: "The StadiumPulse AI service is temporarily experiencing high latency. For direct indoor wayfinding: Gate A connects to Concourse East; restrooms are located near Sections 104, 118, and 224; medical clinics are near Sector 110.",
        isFallback: true,
      },
      { status: 200 }
    );
  }
}
