import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import { blogPostSchema, formatZodErrors } from "@/lib/validations/admin";

const blogListQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, "Page must be a positive integer.")
    .transform(Number)
    .pipe(z.number().int().min(1, "Page must be at least 1."))
    .optional(),
  limit: z
    .string()
    .regex(/^\d+$/, "Limit must be a positive integer.")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1, "Limit must be at least 1.")
        .max(100, "Limit must be 100 or less.")
    )
    .optional(),
  published: z
    .enum(["true", "false"], {
      error: "published must be 'true' or 'false'.",
    })
    .transform((val) => val === "true")
    .optional(),
});

const strictBlogPostCreateSchema = blogPostSchema.strict();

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

function revalidateBlogPaths(slug: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/admin");
}

export async function GET(request: Request) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const rawQuery: Record<string, string> = {};

  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");
  const publishedParam = searchParams.get("published");

  if (pageParam !== null) rawQuery.page = pageParam;
  if (limitParam !== null) rawQuery.limit = limitParam;
  if (publishedParam !== null) rawQuery.published = publishedParam;

  const parsed = blogListQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters.",
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const page = parsed.data.page ?? 1;
  const limit = parsed.data.limit ?? 20;
  const where =
    parsed.data.published !== undefined
      ? { published: parsed.data.published }
      : {};

  try {
    const [total, items] = await Promise.all([
      prisma.blogPost.count({ where }),
      prisma.blogPost.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: BLOG_POST_SELECT,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        items,
        total,
        page,
        limit,
        totalPages,
      },
      { status: 200 }
    );
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load blog posts.");
  }
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireAdminApiSession();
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

  const parsed = strictBlogPostCreateSchema.safeParse(rawBody);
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
  const resolvedPublishedAt =
    data.publishedAt !== undefined
      ? data.publishedAt
      : data.published
        ? new Date()
        : null;

  try {
    const post = await prisma.blogPost.create({
      data: {
        slug: data.slug,
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        coverImage: data.coverImage ?? null,
        tags: data.tags,
        published: data.published,
        publishedAt: resolvedPublishedAt,
        authorId: session.sub,
      },
      select: BLOG_POST_SELECT,
    });

    revalidateBlogPaths(post.slug);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to create blog post.");
  }
}
