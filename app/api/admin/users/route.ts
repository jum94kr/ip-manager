import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { userCreateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    await requireApiAdmin();
    const payload = userCreateSchema.parse(await request.json());
    const existing = await prisma.user.findUnique({
      where: {
        loginId: payload.loginId
      }
    });

    if (existing) {
      throw new Error("이미 사용 중인 로그인 ID입니다.");
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await prisma.user.create({
      data: {
        loginId: payload.loginId,
        passwordHash,
        role: payload.role
      }
    });

    return NextResponse.json({ ok: true, user });
  } catch (error) {
    return apiError(error);
  }
}
