import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { buildCsv, formatDateTime } from "@/lib/utils";

export async function GET() {
  try {
    const user = await requireApiUser();
    const histories = await prisma.history.findMany({
      where: {
        userId: user.id
      },
      include: {
        template: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const csv = buildCsv([
      ["생성 시각", "템플릿", "IP", "렌더링 결과"],
      ...histories.map((history) => [
        formatDateTime(history.createdAt),
        history.template.name,
        history.ipAddress,
        history.renderedText
      ])
    ]);

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="history-export.csv"'
      }
    });
  } catch (error) {
    return apiError(error);
  }
}
