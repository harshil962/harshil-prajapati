import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

export function handlePrismaApiError(
  error: unknown,
  fallbackMessage = "Unable to process database request."
): NextResponse {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A record with this unique value already exists." },
        { status: 409 }
      );
    }

    if (error.code === "P2003" || error.code === "P2014") {
      return NextResponse.json(
        {
          error:
            "Cannot delete or modify this record because related records depend on it.",
        },
        { status: 409 }
      );
    }

    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Record not found." },
        { status: 404 }
      );
    }
  }

  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
