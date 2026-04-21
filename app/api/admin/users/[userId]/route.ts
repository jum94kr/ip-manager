import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { userUpdateSchema } from "@/lib/validation";

type Context = {
  params: {
    userId: string;
  };
};

export async function PATCH(request: Request, { params }: Context) {
  try {
    const admin = await requireApiAdmin();
    const payload = userUpdateSchema.parse(await request.json());
    const target = await prisma.user.findUnique({
      where: {
        id: params.userId
      }
    });

    if (!target) {
      throw new Error("사용자를 찾을 수 없습니다.");
    }

    if (target.id === admin.id && payload.role !== "ADMIN") {
      throw new Error("현재 로그인한 관리자 계정은 권한을 해제할 수 없습니다.");
    }

    if (target.role === "ADMIN" && payload.role === "USER") {
      const adminCount = await prisma.user.count({
        where: {
          role: "ADMIN"
        }
      });

      if (adminCount === 1) {
        throw new Error("마지막 관리자 계정은 일반 사용자로 변경할 수 없습니다.");
      }
    }

    const passwordHash = payload.password
      ? await bcrypt.hash(payload.password, 10)
      : undefined;

    await prisma.user.update({
      where: {
        id: target.id
      },
      data: {
        role: payload.role,
        ...(passwordHash ? { passwordHash } : {})
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_: Request, { params }: Context) {
  try {
    const admin = await requireApiAdmin();
    const target = await prisma.user.findUnique({
      where: {
        id: params.userId
      }
    });

    if (!target) {
      throw new Error("사용자를 찾을 수 없습니다.");
    }

    if (target.id === admin.id) {
      throw new Error("현재 로그인한 계정은 삭제할 수 없습니다.");
    }

    if (target.role === "ADMIN") {
      const adminCount = await prisma.user.count({
        where: {
          role: "ADMIN"
        }
      });

      if (adminCount === 1) {
        throw new Error("마지막 관리자 계정은 삭제할 수 없습니다.");
      }
    }

    await prisma.user.delete({
      where: {
        id: target.id
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
