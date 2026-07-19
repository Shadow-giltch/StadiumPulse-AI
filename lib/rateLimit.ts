import { NextRequest } from "next/server";

const tracker = new Map<string, { count: number; lastReset: number }>();

const LIMIT = 30; // Max requests
const WINDOW_MS = 60 * 1000; // 1 minute window

export function rateLimit(req: NextRequest): { success: boolean; limit: number; remaining: number } {
  // Use x-forwarded-for or fallback to session/static id
  const ip = req.headers.get("x-forwarded-for") || (req as any).ip || "global-client";
  const now = Date.now();
  const record = tracker.get(ip) || { count: 0, lastReset: now };

  if (now - record.lastReset > WINDOW_MS) {
    record.count = 1;
    record.lastReset = now;
    tracker.set(ip, record);
    return { success: true, limit: LIMIT, remaining: LIMIT - 1 };
  }

  if (record.count >= LIMIT) {
    return { success: false, limit: LIMIT, remaining: 0 };
  }

  record.count += 1;
  tracker.set(ip, record);
  return { success: true, limit: LIMIT, remaining: LIMIT - record.count };
}
