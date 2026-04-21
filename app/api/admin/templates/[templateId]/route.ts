import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { templateSchema } from "@/lib/validation";

type Context = {
  params: {
    templateId: string;
  };
};

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireApiAdmin();
    const payload = templateSchema.parse(await request.json());
    await prisma.template.update({
      where: {
        id: params.templateId
      },
      data: {
        name: payload.name,
        description: payload.description || null,
        content: payload.content
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_: Request, { params }: Context) {
  try {
    await requireApiAdmin();
    await prisma.template.delete({
      where: {
        id: params.templateId
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
