import { createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { prisma } from "@/db/prisma";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const CLEANUP_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

export const EMAIL_MAX_ATTEMPTS = 5;
export const IP_MAX_ATTEMPTS = 15;

export interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

function getRateLimitKey(): Buffer {
  const dedicated = process.env.RATE_LIMIT_SECRET;
  if (dedicated && dedicated.length >= 32) {
    return Buffer.from(dedicated, "utf8");
  }

  const authSecret = process.env.AUTH_SECRET;
  if (authSecret && authSecret.length >= 32) {
    return createHmac("sha256", authSecret)
      .update("hp-rate-limit-v1")
      .digest();
  }

  throw new Error(
    "RATE_LIMIT_SECRET or AUTH_SECRET (>= 32 chars) must be configured."
  );
}

export function isRateLimitConfigured(): boolean {
  const dedicated = process.env.RATE_LIMIT_SECRET;
  const authSecret = process.env.AUTH_SECRET;
  return Boolean(
    (dedicated && dedicated.length >= 32) ||
      (authSecret && authSecret.length >= 32)
  );
}

function hashIdentifier(prefix: "email" | "ip", value: string): string {
  const key = getRateLimitKey();
  return createHmac("sha256", key).update(`${prefix}:${value}`).digest("hex");
}

function parseValidIp(raw: string | null): string | null {
  if (!raw) return null;
  const candidate = raw.trim();
  return isIP(candidate) ? candidate : null;
}

/**
 * Extract client IP strictly from trusted hosting platform headers:
 * - Vercel (`TRUSTED_PROXY_PLATFORM="vercel"` or `VERCEL="1"`):
 *   Reads `x-vercel-forwarded-for` (overwritten by Vercel Edge) or `x-real-ip`.
 * - Render (`TRUSTED_PROXY_PLATFORM="render"`):
 *   IP bucket disabled (`null`) because proxy header trust cannot be
 *   unconditionally guaranteed; per-email rate limit remains active.
 * - Cloudflare (`TRUSTED_PROXY_PLATFORM="cloudflare"`):
 *   Reads `cf-connecting-ip` (overwritten by Cloudflare Edge).
 * - Default / `"none"`:
 *   Does not trust arbitrary `x-forwarded-for` headers; skips IP bucket if untrusted.
 */
export function extractTrustedClientIp(request: Request): string | null {
  const configuredPlatform =
    process.env.TRUSTED_PROXY_PLATFORM?.trim().toLowerCase() ||
    (process.env.VERCEL === "1" ? "vercel" : "none");

  if (configuredPlatform === "vercel") {
    const vercelIp = parseValidIp(
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ?? null
    );
    return vercelIp ?? parseValidIp(request.headers.get("x-real-ip"));
  }

  if (configuredPlatform === "cloudflare") {
    return parseValidIp(request.headers.get("cf-connecting-ip"));
  }

  if (configuredPlatform === "render") {
    return null;
  }

  return null;
}

function getBucketHashes(request: Request, normalizedEmail: string): {
  emailHash: string;
  ipHash: string | null;
  allHashes: string[];
} {
  const emailHash = hashIdentifier("email", normalizedEmail);
  const clientIp = extractTrustedClientIp(request);
  const ipHash = clientIp ? hashIdentifier("ip", clientIp) : null;
  const allHashes = ipHash ? [emailHash, ipHash] : [emailHash];
  return { emailHash, ipHash, allHashes };
}

export async function cleanupExpiredLoginAttempts(
  now: Date = new Date()
): Promise<void> {
  const cutoff = new Date(now.getTime() - CLEANUP_AGE_MS);
  await prisma.loginAttempt.deleteMany({
    where: {
      windowStart: { lt: cutoff },
      OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }],
    },
  });
}

export async function checkLoginRateLimit(
  request: Request,
  normalizedEmail: string
): Promise<RateLimitCheckResult> {
  const now = new Date();
  const { allHashes } = getBucketHashes(request, normalizedEmail);

  const records = await prisma.loginAttempt.findMany({
    where: { keyHash: { in: allHashes } },
    select: { lockedUntil: true },
  });

  let maxRetrySeconds = 0;
  for (const record of records) {
    if (record.lockedUntil && record.lockedUntil > now) {
      const seconds = Math.ceil(
        (record.lockedUntil.getTime() - now.getTime()) / 1000
      );
      if (seconds > maxRetrySeconds) {
        maxRetrySeconds = seconds;
      }
    }
  }

  return {
    allowed: maxRetrySeconds === 0,
    retryAfterSeconds: maxRetrySeconds,
  };
}

async function recordFailedBucket(
  keyHash: string,
  maxAttempts: number,
  now: Date
): Promise<Date | null> {
  const windowCutoff = new Date(now.getTime() - WINDOW_MS);
  const lockUntil = new Date(now.getTime() + LOCKOUT_MS);

  const rows = await prisma.$queryRaw<Array<{ lockedUntil: Date | null }>>`
    INSERT INTO "LoginAttempt" ("id", "keyHash", "failedCount", "windowStart", "lockedUntil", "updatedAt")
    VALUES (${randomUUID()}, ${keyHash}, 1, ${now}, NULL, ${now})
    ON CONFLICT ("keyHash") DO UPDATE SET
      "failedCount" = CASE
        WHEN ("LoginAttempt"."lockedUntil" IS NOT NULL AND "LoginAttempt"."lockedUntil" <= ${now})
          OR ("LoginAttempt"."lockedUntil" IS NULL AND "LoginAttempt"."windowStart" < ${windowCutoff})
        THEN 1
        ELSE "LoginAttempt"."failedCount" + 1
      END,
      "windowStart" = CASE
        WHEN ("LoginAttempt"."lockedUntil" IS NOT NULL AND "LoginAttempt"."lockedUntil" <= ${now})
          OR ("LoginAttempt"."lockedUntil" IS NULL AND "LoginAttempt"."windowStart" < ${windowCutoff})
        THEN ${now}
        ELSE "LoginAttempt"."windowStart"
      END,
      "lockedUntil" = CASE
        WHEN ("LoginAttempt"."lockedUntil" IS NOT NULL AND "LoginAttempt"."lockedUntil" <= ${now})
          OR ("LoginAttempt"."lockedUntil" IS NULL AND "LoginAttempt"."windowStart" < ${windowCutoff})
        THEN NULL
        WHEN "LoginAttempt"."lockedUntil" IS NOT NULL AND "LoginAttempt"."lockedUntil" > ${now}
        THEN "LoginAttempt"."lockedUntil"
        WHEN "LoginAttempt"."failedCount" + 1 >= ${maxAttempts}
        THEN ${lockUntil}
        ELSE NULL
      END,
      "updatedAt" = ${now}
    RETURNING "lockedUntil"
  `;

  return rows[0]?.lockedUntil ?? null;
}

export async function recordFailedLoginAttempt(
  request: Request,
  normalizedEmail: string
): Promise<RateLimitCheckResult> {
  const now = new Date();
  const { emailHash, ipHash } = getBucketHashes(request, normalizedEmail);

  const lockDates: Array<Date | null> = [];
  lockDates.push(await recordFailedBucket(emailHash, EMAIL_MAX_ATTEMPTS, now));
  if (ipHash) {
    lockDates.push(await recordFailedBucket(ipHash, IP_MAX_ATTEMPTS, now));
  }

  // Independent stale-record cleanup (does not rely solely on successful logins)
  if (now.getUTCSeconds() < 10) {
    await cleanupExpiredLoginAttempts(now).catch(() => {});
  }

  let maxRetrySeconds = 0;
  for (const lockedUntil of lockDates) {
    if (lockedUntil && lockedUntil > now) {
      const seconds = Math.ceil(
        (lockedUntil.getTime() - now.getTime()) / 1000
      );
      if (seconds > maxRetrySeconds) {
        maxRetrySeconds = seconds;
      }
    }
  }

  return {
    allowed: maxRetrySeconds === 0,
    retryAfterSeconds: maxRetrySeconds,
  };
}

export async function clearLoginRateLimit(
  request: Request,
  normalizedEmail: string
): Promise<void> {
  const now = new Date();
  const { allHashes } = getBucketHashes(request, normalizedEmail);

  await prisma.loginAttempt.deleteMany({
    where: { keyHash: { in: allHashes } },
  });

  await cleanupExpiredLoginAttempts(now).catch(() => {});
}
