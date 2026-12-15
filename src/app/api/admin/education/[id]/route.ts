import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  educationUpdateSchema,
  formatZodErrors,
} from "@/lib/validations/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function revalidateCareerPages() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/experience");
  revalidatePath("/resume");
  revalidatePath("/admin");
}

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const item = await prisma.education.findUnique({ where: { id } });
    if (!item) {
      return NextResponse.json(
        { error: "Education record not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ education: item }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load education record.");
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = educationUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { error: "No update fields provided." },
      { status: 400 }
    );
  }

  try {
    const item = await prisma.education.update({
      where: { id },
      data: {
        ...(data.degree !== undefined ? { degree: data.degree } : {}),
        ...(data.institution !== undefined
          ? { institution: data.institution }
          : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.period !== undefined ? { period: data.period } : {}),
        ...(data.summary !== undefined ? { summary: data.summary } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });

    revalidateCareerPages();
    return NextResponse.json({ education: item }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update education record.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    await prisma.education.delete({ where: { id } });
    revalidateCareerPages();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to delete education record.");
  }
}
