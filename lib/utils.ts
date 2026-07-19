import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sanitizeString(val: any, maxLength = 2000): string {
  if (typeof val !== "string") return "";
  let clean = val.trim();
  // Strip HTML tags completely
  clean = clean.replace(/<[^>]*>/g, "");
  // Escape special HTML characters to prevent XSS/injection
  clean = clean
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
  // Enforce length limit
  if (clean.length > maxLength) {
    clean = clean.substring(0, maxLength);
  }
  return clean;
}
