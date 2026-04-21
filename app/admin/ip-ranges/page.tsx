import { RangeCreateForm } from "@/components/forms/range-create-form";
import { RangeDeleteButton } from "@/components/forms/range-delete-button";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { calculateUsage } from "@/lib/ip";
import { prisma } from "@/lib/prisma";
import { formatDateTime, statusTone, toKoreanStatus } from "@/lib/utils";

type SearchParams = {
  q?: string;
  status?: string;
  userId?: string;
};

export default async function AdminIpRangesPage({
  searchParams
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin();
  const [users, ranges, grouped, ipRecords] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, loginId: true }
    }),
    prisma.cidrRange.findMany({
      include: { user: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.ipAddress.groupBy({
      by: ["rangeId", "status"],
      _count: { _all: true }
    }),
    prisma.ipAddress.findMany({
      where: {
        ...(searchParams.userId ? { userId: searchParams.userId } : {}),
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
        range: true,
        user: true
      },
      orderBy: {
        numericAddress: "asc"
      },
      take: 300
    })
  ]);

  const usageMap = new Map<string, { used: number; total: number; available: number }>();
  for (const range of ranges) {
    usageMap.set(range.id, { used: 0, total: 0, available: 0 });
  }
  for (const item of grouped) {
    const current = usageMap.get(item.rangeId) ?? { used: 0, total: 0, available: 0 };
    current.total += item._count._all;
    if (item.status === "AVAILABLE") {
      current.available += item._count._all;
    } else {
      current.used += item._count._all;
    }
    usageMap.set(item.rangeId, current);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="CIDR / 전체 IP 관리"
        description="사용자에게 CIDR을 등록하고 전체 IP 주소 현황을 조회합니다."
      />

      <RangeCreateForm users={users} />

      <div className="grid gap-6">
        {ranges.map((range) => {
          const usage = usageMap.get(range.id) ?? { used: 0, total: 0, available: 0 };
          const percent = calculateUsage(usage.total, usage.used);
          return (
            <Card key={range.id}>
              <CardContent className="grid gap-4 p-6 lg:grid-cols-[1fr,auto] lg:items-center">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl font-semibold text-slate-950">
                      {range.cidr}
                    </h3>
                    <Badge variant="secondary">{range.user.loginId}</Badge>
                    <Badge variant="outline">{usage.available}개 미사용</Badge>
                  </div>
                  <p className="text-sm text-slate-500">
                    게이트웨이 {range.gateway} / 네트워크 {range.networkAddress} /
                    브로드캐스트 {range.broadcastAddress}
                  </p>
                  <ProgressBar value={percent} />
                  <p className="text-sm text-slate-500">
                    사용률 {percent}% ({usage.used}/{usage.total})
                  </p>
                </div>
                <RangeDeleteButton rangeId={range.id} />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>전체 IP 조회</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid gap-4 md:grid-cols-4">
            <Input name="q" defaultValue={searchParams.q ?? ""} placeholder="IP 또는 설명 검색" />
            <Select name="status" defaultValue={searchParams.status ?? ""}>
              <option value="">전체 상태</option>
              <option value="AVAILABLE">미사용</option>
              <option value="RESERVED">예약</option>
              <option value="USED">사용 중</option>
            </Select>
            <Select name="userId" defaultValue={searchParams.userId ?? ""}>
              <option value="">전체 사용자</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.loginId}
                </option>
              ))}
            </Select>
            <Button type="submit">적용</Button>
          </form>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>사용자</TableHead>
                <TableHead>CIDR</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>상태</TableHead>
                <TableHead>설명</TableHead>
                <TableHead>할당 시각</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ipRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{record.user.loginId}</TableCell>
                  <TableCell>{record.range.cidr}</TableCell>
                  <TableCell className="font-medium">{record.address}</TableCell>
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
