
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

/** In-memory sliding-window rate limiter. Redis adapter is env-gated (docs/STACK.md). */
const buckets = new Map<string, number[]>();
export function rateLimit(key: string, limit = 60, windowMs = 60000): boolean {
  const now = Date.now();
  const arr = (buckets.get(key) || []).filter(ts => now - ts < windowMs);
  if (arr.length >= limit) { buckets.set(key, arr); return false; }
  arr.push(now); buckets.set(key, arr);
  return true;
}

export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "x-request-id": randomUUID() } });
}

export function err(code: string, message: string, status: number, details?: unknown) {
  return NextResponse.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status, headers: { "x-request-id": randomUUID() } });
}
