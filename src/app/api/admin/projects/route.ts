import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import { formatZodErrors, projectSchema } from "@/lib/validations/admin";

export async function GET() {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  try {
    const projects = await prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({ projects }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load projects.");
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

  const parsed = projectSchema.safeParse(rawBody);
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
    const project = await prisma.project.create({
      data: {
        slug: data.slug,
        title: data.title,
        subtitle: data.subtitle,
        status: data.status,
        category: data.category,
        summary: data.summary,
        highlights: data.highlights,
        technologies: data.technologies,
        githubUrl: data.githubUrl ?? null,
        liveUrl: data.liveUrl ?? null,
        coverImage: data.coverImage ?? null,
        screenshots: data.screenshots,
        featured: data.featured,
        sortOrder: data.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${project.slug}`);
    revalidatePath("/resume");
    revalidatePath("/admin");

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to create project.");
  }
}
