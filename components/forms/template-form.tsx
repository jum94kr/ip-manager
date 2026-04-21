"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { templateSchema } from "@/lib/validation";

type TemplateValues = z.infer<typeof templateSchema>;

export function TemplateCreateForm() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<TemplateValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: "",
      description: "",
      content: "hostname {{HOSTNAME}}\nip {{IP_ADDRESS}}\ngateway {{GATEWAY}}"
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setMessage(null);
    setErrorMessage(null);
    const response = await fetch("/api/admin/templates", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "템플릿 생성에 실패했습니다.");
      return;
    }

    setMessage("템플릿을 생성했습니다.");
    reset({
      name: "",
      description: "",
      content: "hostname {{HOSTNAME}}\nip {{IP_ADDRESS}}\ngateway {{GATEWAY}}"
    });
    router.refresh();
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>템플릿 생성</CardTitle>
        <CardDescription>
          지원 변수: {"{{IP_ADDRESS}}"}, {"{{CIDR}}"}, {"{{SUBNET_MASK}}"},{" "}
          {"{{GATEWAY}}"}, {"{{HOSTNAME}}"}, {"{{USER_NAME}}"}, {"{{DATE}}"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="template-name">이름</Label>
              <Input id="template-name" {...register("name")} />
              {errors.name ? <p className="text-sm text-rose-600">{errors.name.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-description">설명</Label>
              <Input id="template-description" {...register("description")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="template-content">본문</Label>
            <Textarea id="template-content" rows={10} {...register("content")} />
            {errors.content ? (
              <p className="text-sm text-rose-600">{errors.content.message}</p>
            ) : null}
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "생성 중..." : "템플릿 생성"}
          </Button>
        </form>
        {message ? <p className="mt-4 text-sm text-emerald-600">{message}</p> : null}
        {errorMessage ? <p className="mt-4 text-sm text-rose-600">{errorMessage}</p> : null}
      </CardContent>
    </Card>
  );
}

export function TemplateUpdateForm({
  template
}: {
  template: {
    id: string;
    name: string;
    description: string | null;
    content: string;
  };
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<TemplateValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: template.name,
      description: template.description ?? "",
      content: template.content
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setMessage(null);
    setErrorMessage(null);
    const response = await fetch(`/api/admin/templates/${template.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "템플릿 저장에 실패했습니다.");
      return;
    }

    setMessage("저장되었습니다.");
    router.refresh();
  });

  async function handleDelete() {
    const confirmed = window.confirm("이 템플릿을 삭제하시겠습니까?");
    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/admin/templates/${template.id}`, {
      method: "DELETE"
    });
    const result = await response.json();
    if (!response.ok) {
      setErrorMessage(result.message ?? "템플릿 삭제에 실패했습니다.");
      return;
    }
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{template.name}</CardTitle>
        <CardDescription>템플릿 내용을 수정하거나 삭제할 수 있습니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <Input {...register("name")} />
            <Input {...register("description")} placeholder="설명" />
          </div>
          <Textarea rows={9} {...register("content")} />
          {errors.name ? <p className="text-sm text-rose-600">{errors.name.message}</p> : null}
          {errors.content ? (
            <p className="text-sm text-rose-600">{errors.content.message}</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              저장
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete}>
              삭제
            </Button>
          </div>
        </form>
        {message ? <p className="mt-4 text-sm text-emerald-600">{message}</p> : null}
        {errorMessage ? <p className="mt-4 text-sm text-rose-600">{errorMessage}</p> : null}
      </CardContent>
    </Card>
  );
}
