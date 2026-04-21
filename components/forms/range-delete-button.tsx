"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function RangeDeleteButton({ rangeId }: { rangeId: string }) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm("이 CIDR 대역과 하위 IP를 모두 삭제하시겠습니까?");
    if (!confirmed) {
      return;
    }

    setErrorMessage(null);
    const response = await fetch(`/api/admin/ip-ranges/${rangeId}`, {
      method: "DELETE"
    });
    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.message ?? "삭제에 실패했습니다.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="space-y-2">
      <Button type="button" size="sm" variant="destructive" onClick={handleDelete}>
        삭제
      </Button>
      {errorMessage ? <p className="text-xs text-rose-600">{errorMessage}</p> : null}
    </div>
  );
}
