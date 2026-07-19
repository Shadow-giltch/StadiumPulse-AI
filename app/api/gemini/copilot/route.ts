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
        { error: "Too many requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const { prompt, state, language } = await req.json();

    const sanitizedPrompt = sanitizeString(prompt, 1000);
    const sanitizedLanguage = sanitizeString(language, 50) || "English";

    if (!sanitizedPrompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // Caching check
    const cacheInput = { prompt: sanitizedPrompt, state, language: sanitizedLanguage };
    const cacheKey = getCacheKey(cacheInput);
    const cachedResponse = getCachedResponse(cacheKey);
    if (cachedResponse) {
      return NextResponse.json(cachedResponse);
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are "StadiumPulse Ops Copilot", an AI operations specialist for the FIFA World Cup 2026.
    You assist Organizers and Venue Staff with real-time decision-making support.
    
    You will be provided with the CURRENT SIMULATED STADIUM STATE in JSON format:
    - Crowd Density by zone/gate
    - Wait times at gates
    - Weather
    - Transit statuses
    - Active operational incident reports
    
    Your role:
    1. Analyze the question in the context of the simulated stadium signals.
    2. Provide a list of recommended actions, RANKED by urgency or logic.
    3. Include a ONE-LINE rationale citing SPECIFIC SIGNALS from the provided state (e.g., "Because Gate 3 is at 92% capacity and wait time is 45 mins...").
    
    Respond strictly in the language: ${sanitizedLanguage}.
    Always maintain a professional, analytical operational tone.`;

    const contentPrompt = `Current simulated stadium state:
    ${JSON.stringify(state, null, 2)}
    
    Organizer request/question:
    "${sanitizedPrompt}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contentPrompt,
      config: {
        systemInstruction,
        temperature: 0.3, // Lower temperature for more analytical reasoning
      },
    });

    const reply = response.text || "Ops Copilot is currently recalibrating sensors. Safe baseline operational procedures apply.";
    const resultPayload = { text: reply };
    setCachedResponse(cacheKey, resultPayload, 30000); // 30s TTL for Copilot suggestions

    return NextResponse.json(resultPayload);
  } catch (error: any) {
    console.error("Ops Copilot API Error:", error);
    return NextResponse.json(
      {
        text: "Ranked Recommendation:\n1. Maintain current gate plans.\n2. Dispatch secondary staff to active bottlenecks.\n\nRationale: Fallback mode active due to telemetry sync delay.",
        isFallback: true,
      },
      { status: 200 }
    );
  }
}
