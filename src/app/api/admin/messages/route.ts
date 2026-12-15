import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import { formatZodErrors } from "@/lib/validations/admin";

const messagesQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, "Page must be a positive integer.")
    .transform(Number)
    .pipe(z.number().int().min(1, "Page must be at least 1."))
    .optional(),
  limit: z
    .string()
    .regex(/^\d+$/, "Limit must be a positive integer.")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1, "Limit must be at least 1.")
        .max(100, "Limit must be 100 or less.")
    )
    .optional(),
  isRead: z
    .enum(["true", "false"], {
      error: "isRead must be 'true' or 'false'.",
    })
    .transform((val) => val === "true")
    .optional(),
});

const MESSAGE_SELECT = {
  id: true,
  name: true,
  email: true,
  subject: true,
  message: true,
  isRead: true,
  createdAt: true,
} as const;

export async function GET(request: Request) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const rawQuery: Record<string, string> = {};

  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");
  const isReadParam = searchParams.get("isRead");

  if (pageParam !== null) rawQuery.page = pageParam;
  if (limitParam !== null) rawQuery.limit = limitParam;
  if (isReadParam !== null) rawQuery.isRead = isReadParam;

  const parsed = messagesQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters.",
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const page = parsed.data.page ?? 1;
  const limit = parsed.data.limit ?? 20;
  const where =
    parsed.data.isRead !== undefined ? { isRead: parsed.data.isRead } : {};

  try {
    const [total, items] = await Promise.all([
      prisma.contactMessage.count({ where }),
      prisma.contactMessage.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: MESSAGE_SELECT,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        items,
        total,
        page,
        limit,
        totalPages,
      },
      { status: 200 }
    );
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load contact messages.");
  }
}
