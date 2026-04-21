import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiError(error: unknown, status = 400) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        message: error.issues[0]?.message ?? "입력값이 올바르지 않습니다."
      },
      { status: 422 }
    );
  }

  if (error instanceof Error) {
    const errorStatus =
      typeof (error as Error & { status?: number }).status === "number"
        ? (error as Error & { status: number }).status
        : status;
    return NextResponse.json({ message: error.message }, { status: errorStatus });
  }

  return NextResponse.json(
    { message: "알 수 없는 오류가 발생했습니다." },
    { status }
  );
}
