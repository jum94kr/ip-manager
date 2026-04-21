import { NextResponse } from "next/server";
import { authenticateUser, createSession } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = loginSchema.parse(await request.json());
    const user = await authenticateUser(payload.loginId, payload.password);

    if (!user) {
      return NextResponse.json(
        { message: "아이디 또는 비밀번호가 올바르지 않습니다." },
        { status: 401 }
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      ok: true,
      redirectTo: user.role === "ADMIN" ? "/admin" : "/dashboard"
    });
  } catch (error) {
    return apiError(error);
  }
}
