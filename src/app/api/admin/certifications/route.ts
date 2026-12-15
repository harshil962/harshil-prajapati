import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  certificationSchema,
  formatZodErrors,
} from "@/lib/validations/admin";

function revalidateCareerPages() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/experience");
  revalidatePath("/resume");
  revalidatePath("/admin");
}

export async function GET() {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  try {
    const items = await prisma.certification.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ certifications: items }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load certifications.");
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = certificationSchema.safeParse(rawBody);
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

  try {
    const item = await prisma.certification.create({
      data: {
        title: data.title,
        issuer: data.issuer,
        credentialId: data.credentialId ?? null,
        sortOrder: data.sortOrder,
      },
    });

    revalidateCareerPages();
    return NextResponse.json({ certification: item }, { status: 201 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to create certification.");
  }
}
