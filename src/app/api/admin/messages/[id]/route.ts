import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handlePrismaApiError } from "@/lib/prisma-errors";
import {
  contactMessageUpdateSchema,
  formatZodErrors,
} from "@/lib/validations/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const MESSAGE_SELECT = {
  id: true,
  name: true,
  email: true,
  subject: true,
  message: true,
  isRead: true,
  createdAt: true,
} as const;

const strictMessagePatchSchema = contactMessageUpdateSchema.strict();

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const item = await prisma.contactMessage.findUnique({
      where: { id },
      select: MESSAGE_SELECT,
    });

    if (!item) {
      return NextResponse.json(
        { error: "Contact message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: item }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to load contact message.");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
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

  const parsed = strictMessagePatchSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const item = await prisma.contactMessage.update({
      where: { id },
      data: {
        isRead: parsed.data.isRead,
      },
      select: MESSAGE_SELECT,
    });

    revalidatePath("/admin");
    return NextResponse.json({ message: item }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to update contact message.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApiSession();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    await prisma.contactMessage.delete({
      where: { id },
      select: { id: true },
    });

    revalidatePath("/admin");
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handlePrismaApiError(error, "Unable to delete contact message.");
  }
}
