import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  formatZodErrors,
  skillCategorySchema,
} from "@/lib/validations/admin";

function revalidateSkillPages() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/resume");
  revalidatePath("/admin");
}

export async function GET() {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  try {
    const categories = await prisma.skillCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        skills: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load skill categories.");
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

  const parsed = skillCategorySchema.safeParse(rawBody);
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
    const category = await prisma.skillCategory.create({
      data: {
        slug: data.slug,
        title: data.title,
        description: data.description,
        sortOrder: data.sortOrder,
      },
    });

    revalidateSkillPages();
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to create skill category.");
  }
}
