import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Conditional Redis initialization - only if environment variables are available
let openaiRateLimiter: Ratelimit | null = null;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  openaiRateLimiter = new Ratelimit({
    redis: Redis.fromEnv(), // Auto-uses UPSTASH_REDIS_REST_URL and _TOKEN
    limiter: Ratelimit.slidingWindow(10, "60 s"), // 10 requests per 60 seconds
    analytics: true,
    prefix: "@prdkt/openai-validation",
  });
}

export async function checkRateLimit(identifier: string) {
  // If rate limiter not initialized (missing env vars), allow the request
  if (!openaiRateLimiter) {
    console.warn('Rate limiter not initialized - missing Upstash Redis credentials');
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }

  const { success, limit, remaining, reset } = await openaiRateLimiter.limit(identifier);
  return { success, limit, remaining, reset };
}

export { openaiRateLimiter };
