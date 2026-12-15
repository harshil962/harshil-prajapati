import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import { formatZodErrors, skillSchema } from "@/lib/validations/admin";

function revalidateSkillPages() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/resume");
  revalidatePath("/admin");
}

export async function GET(request: Request) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const categoryId = new URL(request.url).searchParams.get("categoryId");

  try {
    const skills = await prisma.skill.findMany({
      where: categoryId ? { categoryId } : undefined,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        category: {
          select: { id: true, slug: true, title: true },
        },
      },
    });

    return NextResponse.json({ skills }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load skills.");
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

  const parsed = skillSchema.safeParse(rawBody);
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

    const skill = await prisma.skill.create({
      data: {
        name: data.name,
        categoryId: data.categoryId,
        sortOrder: data.sortOrder,
      },
      include: {
        category: {
          select: { id: true, slug: true, title: true },
        },
      },
    });

    revalidateSkillPages();
    return NextResponse.json({ skill }, { status: 201 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to create skill.");
  }
}
