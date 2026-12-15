import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  certificationUpdateSchema,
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
    const item = await prisma.certification.findUnique({ where: { id } });
    if (!item) {
      return NextResponse.json(
        { error: "Certification not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ certification: item }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load certification.");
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

  const parsed = certificationUpdateSchema.safeParse(rawBody);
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
    const item = await prisma.certification.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.issuer !== undefined ? { issuer: data.issuer } : {}),
        ...(data.credentialId !== undefined
          ? { credentialId: data.credentialId }
          : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });

    revalidateCareerPages();
    return NextResponse.json({ certification: item }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update certification.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    await prisma.certification.delete({ where: { id } });
    revalidateCareerPages();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to delete certification.");
  }
}
