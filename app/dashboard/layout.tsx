import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth";

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  if (user.role !== "USER") {
    redirect("/admin");
  }

  return (
    <AppShell role={user.role} loginId={user.loginId}>
      {children}
    </AppShell>
  );
}
