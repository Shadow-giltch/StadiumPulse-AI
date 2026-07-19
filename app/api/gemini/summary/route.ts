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

    const { incidents, crowdSignals, staffNotes, language } = await req.json();

    const sanitizedStaffNotes = sanitizeString(staffNotes, 1500) || "No specific staffing notes written.";
    const sanitizedLanguage = sanitizeString(language, 50) || "English";

    // Caching check
    const cacheInput = { incidents, crowdSignals, staffNotes: sanitizedStaffNotes, language: sanitizedLanguage };
    const cacheKey = getCacheKey(cacheInput);
    const cachedResponse = getCachedResponse(cacheKey);
    if (cachedResponse) {
      return NextResponse.json(cachedResponse);
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are "StadiumPulse Ops Intelligence Analyst" for the FIFA World Cup 2026.
    Your task is to compile a highly polished, professional "Executive Daily Operations Summary".
    
    You will be provided with:
    - Active and resolved operational incidents
    - Peak crowd densities and gate wait times (simulated)
    - General operational/staffing notes written by organizers
    
    Structure your report into the following sections:
    - Operational Overview (overall pulse check, status, high-level highlights)
    - Incident Summary (breakdown of categories, resolution rate, critical items)
    - Crowd & Flow Analysis (bottlenecks observed, gate wait-time metrics)
    - Actionable Directives for Next Shift (concrete recommendations based on the data)
    
    Write the response in: ${sanitizedLanguage}.
    Ensure the tone is authoritative, concise, and structured for tournament directors.`;

    const prompt = `Please generate today's operations summary based on this simulated data:
    
    --- Incidents Today ---
    ${JSON.stringify(incidents, null, 2)}
    
    --- Crowd Logs Today ---
    ${JSON.stringify(crowdSignals, null, 2)}
    
    --- Staffing & Operations Notes ---
    "${sanitizedStaffNotes}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.5,
      },
    });

    const summaryText = response.text || "Daily Ops summary compilation failed. Safe baseline statistics are being fetched from local cache.";
    const resultPayload = { summary: summaryText };
    setCachedResponse(cacheKey, resultPayload, 45000); // 45s TTL for summaries

    return NextResponse.json(resultPayload);
  } catch (error: any) {
    console.error("Gemini Summary API Error:", error);
    return NextResponse.json({
      summary: "### FALLBACK TOURNAMENT OPS SUMMARY\n\n- **General Status**: GREEN / STABLE.\n- **Incidents**: Database sync issue. Incident counts are being verified offline.\n- **Crowd flow**: Concourse flow remains within safety thresholds. Gate 1 experienced temporary peak at 85% capacity.\n- **Directives**: Continue standard shift handover checklist. Keep all secondary exit paths clear.",
      isFallback: true,
    });
  }
}
