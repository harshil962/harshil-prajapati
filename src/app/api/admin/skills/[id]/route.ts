import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import { formatZodErrors, skillUpdateSchema } from "@/lib/validations/admin";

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
    const skill = await prisma.skill.findUnique({
      where: { id },
      include: {
        category: {
          select: { id: true, slug: true, title: true },
        },
      },
    });

    if (!skill) {
      return NextResponse.json({ error: "Skill not found." }, { status: 404 });
    }

    return NextResponse.json({ skill }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load skill.");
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

  const parsed = skillUpdateSchema.safeParse(rawBody);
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
    if (data.categoryId !== undefined) {
      const category = await prisma.skillCategory.findUnique({
        where: { id: data.categoryId },
        select: { id: true },
      });

      if (!category) {
        return NextResponse.json(
          { error: "Skill category not found." },
          { status: 404 }
        );
      }
    }

    const skill = await prisma.skill.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.categoryId !== undefined
          ? { categoryId: data.categoryId }
          : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
      include: {
        category: {
          select: { id: true, slug: true, title: true },
        },
      },
    });

    revalidateSkillPages();
    return NextResponse.json({ skill }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update skill.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    await prisma.skill.delete({
      where: { id },
    });

    revalidateSkillPages();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to delete skill.");
  }
}
