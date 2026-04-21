import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { buildCsv, formatDateTime } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser();
    const { searchParams } = new URL(request.url);
    const rangeId = searchParams.get("rangeId");
    const status = searchParams.get("status");
    const query = searchParams.get("q");

    const records = await prisma.ipAddress.findMany({
      where: {
        userId: user.id,
        ...(rangeId ? { rangeId } : {}),
        ...(status ? { status: status as "AVAILABLE" | "RESERVED" | "USED" } : {}),
        ...(query
          ? {
              OR: [
                { address: { contains: query } },
                { description: { contains: query, mode: "insensitive" } }
              ]
            }
          : {})
      },
      include: {
        range: true
      },
      orderBy: {
        numericAddress: "asc"
      }
    });

    const csv = buildCsv([
      ["IP", "CIDR", "상태", "설명", "할당 시각"],
      ...records.map((record) => [
        record.address,
        record.range.cidr,
        record.status,
        record.description ?? "",
        formatDateTime(record.assignedAt)
      ])
    ]);

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ip-export.csv"'
      }
    });
  } catch (error) {
    return apiError(error);
  }
}
