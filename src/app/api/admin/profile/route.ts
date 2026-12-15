import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import { formatZodErrors, siteProfileSchema } from "@/lib/validations/admin";

const SINGLETON_PROFILE_ID = "default";

export async function GET() {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  try {
    const profile = await prisma.siteProfile.findUnique({
      where: { id: SINGLETON_PROFILE_ID },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Site profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load site profile.");
  }
}

export async function PUT(request: Request) {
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

  const parsed = siteProfileSchema.safeParse(rawBody);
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
    const profile = await prisma.siteProfile.upsert({
      where: { id: SINGLETON_PROFILE_ID },
      update: {
        fullName: data.fullName,
        monogram: data.monogram,
        role: data.role,
        headline: data.headline,
        bio: data.bio,
        githubUrl: data.githubUrl,
        linkedinUrl: data.linkedinUrl,
        repoUrl: data.repoUrl,
        ...(data.resumeUrl !== undefined ? { resumeUrl: data.resumeUrl } : {}),
      },
      create: {
        id: SINGLETON_PROFILE_ID,
        fullName: data.fullName,
        monogram: data.monogram,
        role: data.role,
        headline: data.headline,
        bio: data.bio,
        githubUrl: data.githubUrl,
        linkedinUrl: data.linkedinUrl,
        repoUrl: data.repoUrl,
        resumeUrl: data.resumeUrl ?? null,
      },
    });

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/resume");
    revalidatePath("/admin");

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update site profile.");
  }
}
