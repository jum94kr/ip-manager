import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardTemplatesPage() {
  await requireUser();
  const templates = await prisma.template.findMany({
    orderBy: {
      createdAt: "desc"
    }
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="템플릿 둘러보기"
        description="사용 가능한 설정 템플릿을 확인하고 생성 화면에서 바로 사용할 수 있습니다."
      />

      {templates.length === 0 ? (
        <EmptyState
          title="등록된 템플릿이 없습니다."
          description="관리자가 템플릿을 추가하면 이 화면에서 바로 확인할 수 있습니다."
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {templates.map((template) => (
            <Card key={template.id}>
              <CardHeader>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription>{template.description ?? "설명 없음"}</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="overflow-auto rounded-2xl bg-slate-950 p-4 text-sm leading-6 text-slate-100">
                  {template.content}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
