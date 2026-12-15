import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  formatZodErrors,
  projectUpdateSchema,
} from "@/lib/validations/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ project }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load project.");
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

  const parsed = projectUpdateSchema.safeParse(rawBody);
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
    const existing = await prisma.project.findUnique({
      where: { id },
      select: { id: true, slug: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.subtitle !== undefined ? { subtitle: data.subtitle } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.summary !== undefined ? { summary: data.summary } : {}),
        ...(data.highlights !== undefined
          ? { highlights: data.highlights }
          : {}),
        ...(data.technologies !== undefined
          ? { technologies: data.technologies }
          : {}),
        ...(data.githubUrl !== undefined ? { githubUrl: data.githubUrl } : {}),
        ...(data.liveUrl !== undefined ? { liveUrl: data.liveUrl } : {}),
        ...(data.coverImage !== undefined
          ? { coverImage: data.coverImage }
          : {}),
        ...(data.screenshots !== undefined
          ? { screenshots: data.screenshots }
          : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${existing.slug}`);
    if (project.slug !== existing.slug) {
      revalidatePath(`/projects/${project.slug}`);
    }
    revalidatePath("/resume");
    revalidatePath("/admin");

    return NextResponse.json({ project }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update project.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const deleted = await prisma.project.delete({
      where: { id },
      select: { id: true, slug: true },
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${deleted.slug}`);
    revalidatePath("/resume");
    revalidatePath("/admin");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to delete project.");
  }
}
