import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import {
  AUTH_COOKIE_NAME,
  getSessionCookieOptions,
  isAuthConfigured,
  signAdminSession,
  verifyPassword,
} from "@/lib/auth";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  isRateLimitConfigured,
  recordFailedLoginAttempt,
} from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations/auth";

function rateLimitedResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: "Too many login attempts. Please try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": String(Math.max(1, retryAfterSeconds)),
      },
    }
  );
}

export async function POST(request: Request) {
  if (!isAuthConfigured() || !isRateLimitConfigured()) {
    return NextResponse.json(
      { error: "Authentication service is not configured." },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  try {
    const preCheck = await checkLoginRateLimit(request, email);
    if (!preCheck.allowed) {
      return rateLimitedResponse(preCheck.retryAfterSeconds);
    }

    const admin = await prisma.adminUser.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        passwordHash: true,
      },
    });

    if (!admin) {
      const failResult = await recordFailedLoginAttempt(request, email);
      if (!failResult.allowed) {
        return rateLimitedResponse(failResult.retryAfterSeconds);
      }
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const validPassword = await verifyPassword(password, admin.passwordHash);
    if (!validPassword) {
      const failResult = await recordFailedLoginAttempt(request, email);
      if (!failResult.allowed) {
        return rateLimitedResponse(failResult.retryAfterSeconds);
      }
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await clearLoginRateLimit(request, email);

    const token = await signAdminSession({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
    });

    const response = NextResponse.json(
      {
        authenticated: true,
        user: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
        },
      },
      { status: 200 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 500 }
    );
  }
}
