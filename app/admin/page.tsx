import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { calculateUsage } from "@/lib/ip";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, statusTone, toKoreanStatus } from "@/lib/utils";

export default async function AdminPage() {
  await requireAdmin();
  const [userCount, rangeCount, templateCount, ipCount, recentAssigned, ranges, grouped] =
    await Promise.all([
      prisma.user.count(),
      prisma.cidrRange.count(),
      prisma.template.count(),
      prisma.ipAddress.count(),
      prisma.ipAddress.findMany({
        where: {
          assignedAt: { not: null }
        },
        include: {
          range: true,
          user: true
        },
        orderBy: {
          assignedAt: "desc"
        },
        take: 10
      }),
      prisma.cidrRange.findMany({
        include: {
          user: true
        },
        orderBy: {
          createdAt: "desc"
        },
        take: 8
      }),
      prisma.ipAddress.groupBy({
        by: ["rangeId", "status"],
        _count: { _all: true }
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
        title="관리자 개요"
        description="전체 사용자, CIDR, 템플릿, IP 사용 현황을 한 번에 관리합니다."
      />

      <div className="grid gap-4 xl:grid-cols-4">
        <StatCard label="사용자 수" value={userCount} />
        <StatCard label="CIDR 수" value={rangeCount} accent="orange" />
        <StatCard label="템플릿 수" value={templateCount} accent="emerald" />
        <StatCard label="전체 IP 수" value={ipCount} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr,0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>CIDR 사용률 상위</CardTitle>
            <CardDescription>최근 등록된 주요 대역의 사용 현황입니다.</CardDescription>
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
                      <p className="text-sm text-slate-500">{range.user.loginId}</p>
                    </div>
                    <Badge variant="outline">{percent}%</Badge>
                  </div>
                  <ProgressBar value={percent} />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>최근 할당</CardTitle>
            <CardDescription>전체 사용자 기준 최근 상태 변경 목록입니다.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>사용자</TableHead>
                  <TableHead>IP</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead>할당 시각</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentAssigned.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.user.loginId}</TableCell>
                    <TableCell>{item.address}</TableCell>
                    <TableCell>
                      <Badge className={statusTone(item.status)} variant="outline">
                        {toKoreanStatus(item.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDateTime(item.assignedAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
