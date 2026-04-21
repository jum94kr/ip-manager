"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    const response = await fetch("/api/auth/logout", {
      method: "POST"
    });

    setPending(false);

    if (response.ok) {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleLogout}
      disabled={pending}
      className="gap-2"
    >
      <LogOut className="h-4 w-4" />
      {pending ? "로그아웃 중..." : "로그아웃"}
    </Button>
  );
}
