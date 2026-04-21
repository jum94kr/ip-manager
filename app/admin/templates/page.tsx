import { TemplateCreateForm, TemplateUpdateForm } from "@/components/forms/template-form";
import { PageHeader } from "@/components/page-header";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminTemplatesPage() {
  await requireAdmin();
  const templates = await prisma.template.findMany({
    orderBy: {
      createdAt: "desc"
    }
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="템플릿 관리"
        description="범용 텍스트 템플릿을 생성, 수정, 삭제하고 사용자에게 제공합니다."
      />

      <TemplateCreateForm />

      <div className="grid gap-6">
        {templates.map((template) => (
          <TemplateUpdateForm key={template.id} template={template} />
        ))}
      </div>
    </div>
  );
}
