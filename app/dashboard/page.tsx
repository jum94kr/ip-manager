import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { calculateUsage } from "@/lib/ip";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, statusTone, toKoreanStatus } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireUser();

  const [totalIps, usedIps, availableIps, ranges, recentAssigned, grouped] =
    await Promise.all([
      prisma.ipAddress.count({ where: { userId: user.id } }),
      prisma.ipAddress.count({
        where: {
          userId: user.id,
          status: { in: ["USED", "RESERVED"] }
        }
      }),
      prisma.ipAddress.count({
        where: {
          userId: user.id,
          status: "AVAILABLE"
        }
      }),
      prisma.cidrRange.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" }
      }),
      prisma.ipAddress.findMany({
        where: {
          userId: user.id,
          assignedAt: { not: null }
        },
        include: {
          range: true
        },
        orderBy: {
          assignedAt: "desc"
        },
        take: 8
      }),
      prisma.ipAddress.groupBy({
        by: ["rangeId", "status"],
        where: {
          userId: user.id
        },
        _count: {
          _all: true
        }
      })
    ]);

  const usageMap = new Map<string, { used: number; total: number }>();
  for (const range of ranges) {
    usageMap.set(range.id, { used: 0, total: 0 });
  }
  for (const item of grouped) {
    const current = usageMap.get(item.rangeId) ?? { used: 0, total: 0 };
    current.total += item._count._all;
    if (item.status !== "AVAILABLE") {
      current.used += item._count._all;
    }
    usageMap.set(item.rangeId, current);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="사용자 대시보드"
        description="내 IP 풀 현황, CIDR 사용률, 최근 할당 이력을 한눈에 확인합니다."
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <StatCard label="총 IP 수" value={totalIps} hint="내 계정에 연결된 전체 IP" />
        <StatCard
          label="사용 중 / 예약"
          value={usedIps}
          hint="USED + RESERVED"
          accent="orange"
        />
        <StatCard
          label="미사용"
          value={availableIps}
          hint="바로 자동 할당 가능한 수량"
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>CIDR별 사용률</CardTitle>
            <CardDescription>대역별로 얼마나 사용 중인지 막대로 표시합니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {ranges.map((range) => {
              const usage = usageMap.get(range.id) ?? { used: 0, total: 0 };
              const percent = calculateUsage(usage.total, usage.used);
              return (
                <div key={range.id} className="space-y-2 rounded-2xl border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{range.cidr}</p>
                      <p className="text-sm text-slate-500">
                        게이트웨이 {range.gateway} / 마스크 {range.subnetMask}
                      </p>
                    </div>
                    <Badge variant="outline">{percent}% 사용</Badge>
                  </div>
                  <ProgressBar value={percent} />
                  <p className="text-sm text-slate-500">
                    {usage.used} / {usage.total} 할당
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>최근 할당 IP</CardTitle>
            <CardDescription>가장 최근에 상태가 변경된 IP를 표시합니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentAssigned.length === 0 ? (
              <p className="text-sm text-slate-500">아직 할당된 IP가 없습니다.</p>
            ) : (
              recentAssigned.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl border p-4"
                >
                  <div>
                    <p className="font-medium text-slate-900">{item.address}</p>
                    <p className="text-sm text-slate-500">{item.range.cidr}</p>
                  </div>
                  <div className="text-right">
                    <Badge className={statusTone(item.status)} variant="outline">
                      {toKoreanStatus(item.status)}
                    </Badge>
                    <p className="mt-2 text-xs text-slate-500">
                      {formatDateTime(item.assignedAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>최근 상태 변경 목록</CardTitle>
          <CardDescription>최근 할당된 IP를 테이블로 빠르게 훑어봅니다.</CardDescription>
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
              {recentAssigned.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.address}</TableCell>
                  <TableCell>{item.range.cidr}</TableCell>
                  <TableCell>
                    <Badge className={statusTone(item.status)} variant="outline">
                      {toKoreanStatus(item.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.description ?? "-"}</TableCell>
                  <TableCell>{formatDateTime(item.assignedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
