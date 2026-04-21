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
import { userCreateSchema } from "@/lib/validation";

type UserCreateValues = z.infer<typeof userCreateSchema>;

export function UserCreateForm() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<UserCreateValues>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
      loginId: "",
      password: "",
      role: "USER"
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setMessage(null);
    setErrorMessage(null);
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "사용자 생성에 실패했습니다.");
      return;
    }

    setMessage("사용자를 생성했습니다.");
    reset({ loginId: "", password: "", role: "USER" });
    router.refresh();
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>사용자 생성</CardTitle>
        <CardDescription>
          로그인 ID, 비밀번호, 권한을 지정해 새 계정을 만듭니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-4" onSubmit={onSubmit}>
          <div className="space-y-2 md:col-span-1">
            <Label htmlFor="new-login-id">로그인 ID</Label>
            <Input id="new-login-id" {...register("loginId")} />
            {errors.loginId ? (
              <p className="text-sm text-rose-600">{errors.loginId.message}</p>
            ) : null}
          </div>
          <div className="space-y-2 md:col-span-1">
            <Label htmlFor="new-password">비밀번호</Label>
            <Input id="new-password" type="password" {...register("password")} />
            {errors.password ? (
              <p className="text-sm text-rose-600">{errors.password.message}</p>
            ) : null}
          </div>
          <div className="space-y-2 md:col-span-1">
            <Label htmlFor="new-role">권한</Label>
            <Select id="new-role" {...register("role")}>
              <option value="USER">사용자</option>
              <option value="ADMIN">관리자</option>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "생성 중..." : "사용자 생성"}
            </Button>
          </div>
        </form>
        {message ? <p className="mt-4 text-sm text-emerald-600">{message}</p> : null}
        {errorMessage ? <p className="mt-4 text-sm text-rose-600">{errorMessage}</p> : null}
      </CardContent>
    </Card>
  );
}
