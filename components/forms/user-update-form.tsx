"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { userUpdateSchema } from "@/lib/validation";

type UserUpdateValues = z.infer<typeof userUpdateSchema>;

export function UserUpdateForm({
  userId,
  defaultRole
}: {
  userId: string;
  defaultRole: "ADMIN" | "USER";
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<UserUpdateValues>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: {
      role: defaultRole,
      password: ""
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setMessage(null);
    setErrorMessage(null);
    const response = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "사용자 수정에 실패했습니다.");
      return;
    }

    setMessage("저장되었습니다.");
    router.refresh();
  });

  async function handleDelete() {
    const confirmed = window.confirm("이 사용자를 삭제하시겠습니까?");
    if (!confirmed) {
      return;
    }

    setMessage(null);
    setErrorMessage(null);

    const response = await fetch(`/api/admin/users/${userId}`, {
      method: "DELETE"
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "사용자 삭제에 실패했습니다.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="space-y-3">
      <form className="grid gap-3 md:grid-cols-3" onSubmit={onSubmit}>
        <Select {...register("role")}>
          <option value="USER">사용자</option>
          <option value="ADMIN">관리자</option>
        </Select>
        <Input type="password" placeholder="새 비밀번호(선택)" {...register("password")} />
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={isSubmitting}>
            저장
          </Button>
          <Button type="button" size="sm" variant="destructive" onClick={handleDelete}>
            삭제
          </Button>
        </div>
      </form>
      {errors.password ? (
        <p className="text-sm text-rose-600">{errors.password.message}</p>
      ) : null}
      {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
      {errorMessage ? <p className="text-sm text-rose-600">{errorMessage}</p> : null}
    </div>
  );
}
