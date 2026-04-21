import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

type Context = {
  params: {
    rangeId: string;
  };
};

export async function DELETE(_: Request, { params }: Context) {
  try {
    await requireApiAdmin();
    await prisma.cidrRange.delete({
      where: {
        id: params.rangeId
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
