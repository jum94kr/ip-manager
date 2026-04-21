import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { templateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    await requireApiAdmin();
    const payload = templateSchema.parse(await request.json());
    const template = await prisma.template.create({
      data: {
        name: payload.name,
        description: payload.description || null,
        content: payload.content
      }
    });

    return NextResponse.json({ ok: true, template });
  } catch (error) {
    return apiError(error);
  }
}
