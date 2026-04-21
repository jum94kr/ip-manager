import { EmptyState } from "@/components/empty-state";
import { GenerateConfigForm } from "@/components/forms/generate-config-form";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardGeneratePage() {
  const user = await requireUser();
  const [ranges, templates, grouped] = await Promise.all([
    prisma.cidrRange.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    }),
    prisma.template.findMany({
      orderBy: { createdAt: "desc" }
    }),
    prisma.ipAddress.groupBy({
      by: ["rangeId", "status"],
      where: { userId: user.id },
      _count: { _all: true }
    })
  ]);

  const availabilityMap = new Map<string, number>();
  for (const item of grouped) {
    if (item.status === "AVAILABLE") {
      availabilityMap.set(item.rangeId, item._count._all);
    }
  }

  const availableRanges = ranges
    .map((range) => ({
      id: range.id,
      cidr: range.cidr,
      availableCount: availabilityMap.get(range.id) ?? 0
    }))
    .filter((range) => range.availableCount > 0);

  return (
    <div className="space-y-8">
      <PageHeader
        title="설정 생성"
        description="미사용 IP를 자동으로 할당하고 범용 텍스트 설정을 즉시 생성합니다."
      />

      {availableRanges.length === 0 || templates.length === 0 ? (
        <EmptyState
          title="생성 준비가 아직 부족합니다."
          description="사용 가능한 CIDR 대역과 템플릿이 모두 있어야 설정을 생성할 수 있습니다."
        />
      ) : (
        <GenerateConfigForm ranges={availableRanges} templates={templates} />
      )}
    </div>
  );
}
