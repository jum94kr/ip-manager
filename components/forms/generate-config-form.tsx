"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CopyButton } from "@/components/copy-button";
import { DownloadTextButton } from "@/components/download-text-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { generationSchema } from "@/lib/validation";

type GenerateValues = z.infer<typeof generationSchema>;

type ResultState = {
  assignedIp: string;
  renderedText: string;
  cidr: string;
  templateName: string;
};

export function GenerateConfigForm({
  ranges,
  templates
}: {
  ranges: Array<{ id: string; cidr: string; availableCount: number }>;
  templates: Array<{ id: string; name: string; description: string | null }>;
}) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<GenerateValues>({
    resolver: zodResolver(generationSchema),
    defaultValues: {
      rangeId: ranges[0]?.id ?? "",
      templateId: templates[0]?.id ?? "",
      status: "USED",
      hostname: "",
      description: ""
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);
    setResult(null);
    const response = await fetch("/api/dashboard/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });

    const payload = await response.json();
    if (!response.ok) {
      setErrorMessage(payload.message ?? "설정 생성에 실패했습니다.");
      return;
    }

    setResult({
      assignedIp: payload.assignedIp,
      renderedText: payload.renderedText,
      cidr: payload.cidr,
      templateName: payload.templateName
    });
    router.refresh();
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
      <Card>
        <CardHeader>
          <CardTitle>자동 IP 할당 + 설정 생성</CardTitle>
          <CardDescription>
            선택한 대역에서 가장 낮은 미사용 IP를 할당하고 템플릿 변수를 자동
            치환합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="generate-range">CIDR</Label>
                <Select id="generate-range" {...register("rangeId")}>
                  {ranges.map((range) => (
                    <option key={range.id} value={range.id}>
                      {range.cidr} (미사용 {range.availableCount}개)
                    </option>
                  ))}
                </Select>
                {errors.rangeId ? (
                  <p className="text-sm text-rose-600">{errors.rangeId.message}</p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="generate-template">템플릿</Label>
                <Select id="generate-template" {...register("templateId")}>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </Select>
                {errors.templateId ? (
                  <p className="text-sm text-rose-600">{errors.templateId.message}</p>
                ) : null}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="generate-hostname">호스트명</Label>
                <Input id="generate-hostname" {...register("hostname")} />
                {errors.hostname ? (
                  <p className="text-sm text-rose-600">{errors.hostname.message}</p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="generate-status">할당 상태</Label>
                <Select id="generate-status" {...register("status")}>
                  <option value="USED">사용 중</option>
                  <option value="RESERVED">예약</option>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="generate-description">설명</Label>
              <Input
                id="generate-description"
                placeholder="예: 운영 서버 01"
                {...register("description")}
              />
            </div>
            {errorMessage ? <p className="text-sm text-rose-600">{errorMessage}</p> : null}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "생성 중..." : "자동 IP 할당 + 설정 생성"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>생성 결과</CardTitle>
          <CardDescription>
            결과를 복사하거나 `.txt` 파일로 바로 내려받을 수 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {result ? (
            <>
              <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <div>할당 IP: {result.assignedIp}</div>
                <div>CIDR: {result.cidr}</div>
                <div>템플릿: {result.templateName}</div>
              </div>
              <pre className="max-h-[420px] overflow-auto rounded-2xl bg-slate-950 p-4 text-sm leading-6 text-slate-100">
                {result.renderedText}
              </pre>
              <div className="flex flex-wrap gap-2">
                <CopyButton text={result.renderedText} />
                <DownloadTextButton
                  text={result.renderedText}
                  filename={`${result.assignedIp.replace(/\./g, "-")}.txt`}
                />
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
              아직 생성된 결과가 없습니다. 왼쪽 폼을 입력한 뒤 생성 버튼을 눌러주세요.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
