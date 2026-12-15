import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  blogPostUpdateSchema,
  formatZodErrors,
} from "@/lib/validations/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const strictBlogPostUpdateSchema = blogPostUpdateSchema.strict();

const BLOG_POST_SELECT = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  content: true,
  coverImage: true,
  tags: true,
  published: true,
  publishedAt: true,
  authorId: true,
  author: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  createdAt: true,
  updatedAt: true,
} as const;

function revalidateBlogPaths(slug: string, previousSlug?: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/blog/${previousSlug}`);
  }
  revalidatePath("/admin");
}

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const post = await prisma.blogPost.findUnique({
      where: { id },
      select: BLOG_POST_SELECT,
    });

    if (!post) {
      return NextResponse.json(
        { error: "Blog post not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ post }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load blog post.");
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

  const parsed = strictBlogPostUpdateSchema.safeParse(rawBody);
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
    const existing = await prisma.blogPost.findUnique({
      where: { id },
      select: { id: true, slug: true, publishedAt: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Blog post not found." },
        { status: 404 }
      );
    }

    const publishedAtUpdate =
      data.publishedAt !== undefined
        ? { publishedAt: data.publishedAt }
        : data.published === true && existing.publishedAt === null
          ? { publishedAt: new Date() }
          : {};

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.excerpt !== undefined ? { excerpt: data.excerpt } : {}),
        ...(data.content !== undefined ? { content: data.content } : {}),
        ...(data.coverImage !== undefined
          ? { coverImage: data.coverImage }
          : {}),
        ...(data.tags !== undefined ? { tags: data.tags } : {}),
        ...(data.published !== undefined ? { published: data.published } : {}),
        ...publishedAtUpdate,
      },
      select: BLOG_POST_SELECT,
    });

    revalidateBlogPaths(post.slug, existing.slug);
    return NextResponse.json({ post }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update blog post.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const deleted = await prisma.blogPost.delete({
      where: { id },
      select: { id: true, slug: true },
    });

    revalidateBlogPaths(deleted.slug);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to delete blog post.");
  }
}
