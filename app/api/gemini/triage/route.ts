import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { Type } from "@google/genai";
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

    const { title, description, zone } = await req.json();

    const sanitizedTitle = sanitizeString(title, 200);
    const sanitizedDescription = sanitizeString(description, 1000);
    const sanitizedZone = sanitizeString(zone, 50);

    if (!sanitizedTitle || !sanitizedDescription) {
      return NextResponse.json({ error: "Title and description are required" }, { status: 400 });
    }

    // Caching check
    const cacheInput = { title: sanitizedTitle, description: sanitizedDescription, zone: sanitizedZone };
    const cacheKey = getCacheKey(cacheInput);
    const cachedResponse = getCachedResponse(cacheKey);
    if (cachedResponse) {
      return NextResponse.json(cachedResponse);
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a high-speed operational triage officer for a FIFA World Cup stadium.
    You must analyze the incoming incident reports (Title, Description, Zone) and automatically categorize, assign severity, suggest an owner/team, and write a concise, one-sentence operational rationale.
    
    Severities:
    - critical: Immediate danger to life, major fire, structural issue, active stadium-wide panic.
    - high: Active fights, medical emergencies (heart attacks, fainting), complete gate blockage, electrical failure.
    - medium: Minor physical disputes, filled bins blocking stairs, ticket scanner failures, minor leaks.
    - low: Spilled drinks, digital sign glitches, minor littering.
    
    Categories:
    - security
    - medical
    - facility
    - crowd
    - other
    
    Response format must strictly be JSON matching the specified schema.`;

    const prompt = `Incident details:
    Title: ${sanitizedTitle}
    Description: ${sanitizedDescription}
    Zone: ${sanitizedZone}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            severity: {
              type: Type.STRING,
              description: "Must be one of: low, medium, high, critical",
            },
            category: {
              type: Type.STRING,
              description: "Must be one of: security, medical, facility, crowd, other",
            },
            suggestedOwner: {
              type: Type.STRING,
              description: "Specific unit, e.g., 'Medical First Aid Team B', 'Concourse Sanitation Unit', 'Gate Access Control Supervisor', 'Security Unit 4'",
            },
            rationale: {
              type: Type.STRING,
              description: "A one-sentence explanation for these triage decisions based on stadium operations.",
            },
          },
          required: ["severity", "category", "suggestedOwner", "rationale"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const parsedResult = JSON.parse(resultText);
    setCachedResponse(cacheKey, parsedResult, 60000); // 60s TTL for triage since incidents don't change triage properties in real time

    return NextResponse.json(parsedResult);
  } catch (error: any) {
    console.error("Gemini Triage API Error:", error);
    // Graceful fallback triage
    return NextResponse.json({
      severity: "medium",
      category: "other",
      suggestedOwner: "Venue Duty Manager",
      rationale: "Automated triage is offline. Assigned to Duty Manager for manual review.",
    });
  }
}
