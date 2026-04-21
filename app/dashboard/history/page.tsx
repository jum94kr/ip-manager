import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { DownloadTextButton } from "@/components/download-text-button";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";

export default async function DashboardHistoryPage() {
  const user = await requireUser();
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

  return (
    <div className="space-y-8">
      <PageHeader
        title="생성 이력"
        description="자동 IP 할당과 템플릿 생성 결과를 다시 확인하고 내려받을 수 있습니다."
        action={
          <Button asChild variant="secondary">
            <Link href="/api/export/history">CSV 내보내기</Link>
          </Button>
        }
      />

      {histories.length === 0 ? (
        <EmptyState
          title="아직 생성 이력이 없습니다."
          description="설정 생성 화면에서 템플릿을 실행하면 이력과 렌더링 결과가 저장됩니다."
        />
      ) : (
        <div className="space-y-6">
          {histories.map((history) => (
            <Card key={history.id}>
              <CardHeader>
                <CardTitle>{history.template.name}</CardTitle>
                <CardDescription>
                  {history.ipAddress} / {formatDateTime(history.createdAt)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <pre className="overflow-auto rounded-2xl bg-slate-950 p-4 text-sm leading-6 text-slate-100">
                  {history.renderedText}
                </pre>
                <div className="flex flex-wrap gap-2">
                  <CopyButton text={history.renderedText} />
                  <DownloadTextButton
                    text={history.renderedText}
                    filename={`${history.ipAddress.replace(/\./g, "-")}-${history.id}.txt`}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
