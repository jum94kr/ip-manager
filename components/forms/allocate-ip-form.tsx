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
import { Select } from "@/components/ui/select";
import { allocationSchema } from "@/lib/validation";

type AllocationValues = z.infer<typeof allocationSchema>;

export function AllocateIpForm({
  ranges
}: {
  ranges: Array<{ id: string; cidr: string; availableCount: number }>;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<AllocationValues>({
    resolver: zodResolver(allocationSchema),
    defaultValues: {
      rangeId: ranges[0]?.id ?? "",
      status: "USED",
      description: ""
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setMessage(null);
    setErrorMessage(null);
    const response = await fetch("/api/dashboard/allocate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "자동 할당에 실패했습니다.");
      return;
    }

    setMessage(`할당 완료: ${result.assignedIp} (${result.cidr})`);
    router.refresh();
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>미사용 IP 자동 할당</CardTitle>
        <CardDescription>
          가장 낮은 AVAILABLE IP를 우선 선택하고 중복 없이 상태를 변경합니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-4" onSubmit={onSubmit}>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="allocation-range">대상 CIDR</Label>
            <Select id="allocation-range" {...register("rangeId")}>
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
            <Label htmlFor="allocation-status">할당 상태</Label>
            <Select id="allocation-status" {...register("status")}>
              <option value="USED">사용 중</option>
              <option value="RESERVED">예약</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="allocation-description">설명</Label>
            <Input id="allocation-description" {...register("description")} />
          </div>
          <div className="md:col-span-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "할당 중..." : "자동 할당 실행"}
            </Button>
          </div>
        </form>
        {message ? <p className="mt-4 text-sm text-emerald-600">{message}</p> : null}
        {errorMessage ? <p className="mt-4 text-sm text-rose-600">{errorMessage}</p> : null}
      </CardContent>
    </Card>
  );
}
