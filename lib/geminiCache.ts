import { createHash } from "crypto";

interface CacheEntry {
  response: any;
  expiry: number;
}

const cache = new Map<string, CacheEntry>();

export function getCacheKey(data: any): string {
  const serialized = JSON.stringify(data);
  return createHash("sha256").update(serialized).digest("hex");
}

export function getCachedResponse(key: string): any | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.response;
}

export function setCachedResponse(key: string, response: any, ttlMs: number = 30000): void {
  cache.set(key, {
    response,
    expiry: Date.now() + ttlMs,
  });
}

export function clearCache(): void {
  cache.clear();
}
