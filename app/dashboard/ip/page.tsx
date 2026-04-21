import Link from "next/link";
import { AllocateIpForm } from "@/components/forms/allocate-ip-form";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, statusTone, toKoreanStatus } from "@/lib/utils";

type SearchParams = {
  q?: string;
  status?: string;
  rangeId?: string;
};

export default async function DashboardIpPage({
  searchParams
}: {
  searchParams: SearchParams;
}) {
  const user = await requireUser();
  const [ranges, grouped, ipRecords] = await Promise.all([
    prisma.cidrRange.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    }),
    prisma.ipAddress.groupBy({
      by: ["rangeId", "status"],
      where: { userId: user.id },
      _count: { _all: true }
    }),
    prisma.ipAddress.findMany({
      where: {
        userId: user.id,
        ...(searchParams.rangeId ? { rangeId: searchParams.rangeId } : {}),
        ...(searchParams.status
          ? { status: searchParams.status as "AVAILABLE" | "RESERVED" | "USED" }
          : {}),
        ...(searchParams.q
          ? {
              OR: [
                { address: { contains: searchParams.q } },
                { description: { contains: searchParams.q, mode: "insensitive" } }
              ]
            }
          : {})
      },
      include: {
        range: true
      },
      orderBy: {
        numericAddress: "asc"
      },
      take: 200
    })
  ]);

  const availabilityMap = new Map<string, number>();
  for (const item of grouped) {
    if (item.status === "AVAILABLE") {
      availabilityMap.set(item.rangeId, item._count._all);
    }
  }

  const exportParams = new URLSearchParams();
  if (searchParams.q) exportParams.set("q", searchParams.q);
  if (searchParams.status) exportParams.set("status", searchParams.status);
  if (searchParams.rangeId) exportParams.set("rangeId", searchParams.rangeId);

  return (
    <div className="space-y-8">
      <PageHeader
        title="IP 상태"
        description="CIDR별 IP 상태를 검색하고, 미사용 IP를 자동으로 할당할 수 있습니다."
        action={
          <Button asChild variant="secondary">
            <Link href={`/api/export/ip?${exportParams.toString()}`}>CSV 내보내기</Link>
          </Button>
        }
      />

      <AllocateIpForm
        ranges={ranges.map((range) => ({
          id: range.id,
          cidr: range.cidr,
          availableCount: availabilityMap.get(range.id) ?? 0
        }))}
      />

      <Card>
        <CardHeader>
          <CardTitle>검색 및 필터</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-4">
            <Input name="q" defaultValue={searchParams.q ?? ""} placeholder="IP 또는 설명 검색" />
            <Select name="status" defaultValue={searchParams.status ?? ""}>
              <option value="">전체 상태</option>
              <option value="AVAILABLE">미사용</option>
              <option value="RESERVED">예약</option>
              <option value="USED">사용 중</option>
            </Select>
            <Select name="rangeId" defaultValue={searchParams.rangeId ?? ""}>
              <option value="">전체 CIDR</option>
              {ranges.map((range) => (
                <option key={range.id} value={range.id}>
                  {range.cidr}
                </option>
              ))}
            </Select>
            <Button type="submit">적용</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>IP 목록</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>IP</TableHead>
                <TableHead>CIDR</TableHead>
                <TableHead>상태</TableHead>
                <TableHead>설명</TableHead>
                <TableHead>할당 시각</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ipRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.address}</TableCell>
                  <TableCell>{record.range.cidr}</TableCell>
                  <TableCell>
                    <Badge className={statusTone(record.status)} variant="outline">
                      {toKoreanStatus(record.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{record.description ?? "-"}</TableCell>
                  <TableCell>{formatDateTime(record.assignedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
