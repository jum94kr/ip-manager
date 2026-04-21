"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Network,
  FileText,
  History,
  Settings,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "@/components/logout-button";
import { cn, toKoreanRole } from "@/lib/utils";

type NavigationItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const userNavigation: NavigationItem[] = [
  { href: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/dashboard/ip", label: "IP 현황", icon: Network },
  { href: "/dashboard/templates", label: "템플릿", icon: FileText },
  { href: "/dashboard/generate", label: "설정 생성", icon: Settings },
  { href: "/dashboard/history", label: "이력", icon: History }
];

const adminNavigation: NavigationItem[] = [
  { href: "/admin", label: "관리자 개요", icon: LayoutDashboard },
  { href: "/admin/users", label: "사용자 관리", icon: Users },
  { href: "/admin/ip-ranges", label: "CIDR 관리", icon: Network },
  { href: "/admin/templates", label: "템플릿 관리", icon: FileText }
];

export function AppShell({
  children,
  role,
  loginId
}: {
  children: React.ReactNode;
  role: "ADMIN" | "USER";
  loginId: string;
}) {
  const currentPath = usePathname();
  const navigation = role === "ADMIN" ? adminNavigation : userNavigation;

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-6 p-4 lg:flex-row lg:p-6">
        <aside className="w-full rounded-[2rem] border border-white/80 bg-white/90 p-4 shadow-soft backdrop-blur lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:w-80">
          <div className="flex h-full flex-col gap-6">
            <div className="space-y-4 rounded-3xl bg-mesh-gradient p-5">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                  IP MANAGER
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold text-slate-950">
                  Network Ops Hub
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{toKoreanRole(role)}</Badge>
                <Badge variant="outline">{loginId}</Badge>
              </div>
            </div>

            <nav className="grid gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard" || item.href === "/admin"
                    ? currentPath === item.href
                    : currentPath.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-600 transition",
                      active
                        ? "bg-slate-950 text-white shadow-lg shadow-slate-900/15"
                        : "hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto rounded-3xl border bg-slate-50 p-4">
              <p className="text-sm text-slate-500">현재 로그인</p>
              <p className="mt-1 font-display text-xl font-semibold text-slate-900">
                {loginId}
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                서버 권한 체크와 사용자별 데이터 격리를 포함한 세션 기반 인증으로
                동작합니다.
              </p>
              <div className="mt-4">
                <LogoutButton />
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="rounded-[2rem] border border-white/80 bg-white/85 p-5 shadow-soft backdrop-blur lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
