import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  formatZodErrors,
  skillCategoryUpdateSchema,
} from "@/lib/validations/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function revalidateSkillPages() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/resume");
  revalidatePath("/admin");
}

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const category = await prisma.skillCategory.findUnique({
      where: { id },
      include: {
        skills: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Skill category not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ category }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load skill category.");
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

  const parsed = skillCategoryUpdateSchema.safeParse(rawBody);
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
    const category = await prisma.skillCategory.update({
      where: { id },
      data: {
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });

    revalidateSkillPages();
    return NextResponse.json({ category }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update skill category.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const existing = await prisma.skillCategory.findUnique({
      where: { id },
      select: {
        id: true,
        _count: { select: { skills: true } },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Skill category not found." },
        { status: 404 }
      );
    }

    if (existing._count.skills > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete this skill category because it still contains skills.",
        },
        { status: 409 }
      );
    }

    await prisma.skillCategory.delete({
      where: { id },
    });

    revalidateSkillPages();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to delete skill category.");
  }
}
