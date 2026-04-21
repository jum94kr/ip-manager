"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cidrRangeCreateSchema } from "@/lib/validation";

type RangeValues = z.infer<typeof cidrRangeCreateSchema>;

export function RangeCreateForm({
  users
}: {
  users: Array<{ id: string; loginId: string }>;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<RangeValues>({
    resolver: zodResolver(cidrRangeCreateSchema),
    defaultValues: {
      userId: users[0]?.id ?? "",
      cidr: "",
      includeReservedAddresses: false
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setMessage(null);
    setErrorMessage(null);
    const response = await fetch("/api/admin/ip-ranges", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "CIDR 등록에 실패했습니다.");
      return;
    }

    setMessage("CIDR 대역과 IP 풀을 생성했습니다.");
    reset({ userId: values.userId, cidr: "", includeReservedAddresses: false });
    router.refresh();
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>CIDR 등록</CardTitle>
        <CardDescription>
          사용자를 선택한 뒤 CIDR을 입력하면 IP 풀을 자동 생성합니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="range-user">사용자</Label>
            <Select id="range-user" {...register("userId")}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.loginId}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="range-cidr">CIDR</Label>
            <Input id="range-cidr" placeholder="10.200.86.0/24" {...register("cidr")} />
            {errors.cidr ? <p className="text-sm text-rose-600">{errors.cidr.message}</p> : null}
          </div>
          <div className="flex items-end">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "생성 중..." : "CIDR 등록"}
            </Button>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600 md:col-span-4">
            <Checkbox {...register("includeReservedAddresses")} />
            네트워크/브로드캐스트 주소도 포함
          </label>
        </form>
        {message ? <p className="mt-4 text-sm text-emerald-600">{message}</p> : null}
        {errorMessage ? <p className="mt-4 text-sm text-rose-600">{errorMessage}</p> : null}
      </CardContent>
    </Card>
  );
}
