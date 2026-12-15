import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { validateContactPayload } from "@/lib/validations/contact";

export async function POST(request: Request) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const result = validateContactPayload(rawBody);

  if (result.isSpam) {
    return NextResponse.json(
      { error: "Submission could not be processed." },
      { status: 400 }
    );
  }

  if (!result.valid) {
    return NextResponse.json(
      {
        error: "Please fix the highlighted validation errors.",
        fieldErrors: result.errors,
      },
      { status: 400 }
    );
  }

  try {
    await prisma.contactMessage.create({
      data: {
        name: result.data.name,
        email: result.data.email,
        subject: result.data.subject,
        message: result.data.message,
      },
      select: { id: true },
    });

    return NextResponse.json(
      {
        ok: true,
        message: "Thank you! Your message has been received.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Unable to save your message right now. Please reach out directly via LinkedIn or GitHub.",
      },
      { status: 503 }
    );
  }
}
