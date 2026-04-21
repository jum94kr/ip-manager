import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/login-form";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr,0.9fr]">
        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-soft backdrop-blur lg:p-12">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">
            Internal Network Platform
          </p>
          <h1 className="mt-4 max-w-2xl font-display text-5xl font-semibold leading-tight text-slate-950">
            IP 대역 관리와 설정 생성까지 한 번에 처리하는 운영 콘솔
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600">
            사용자별 CIDR 분리, 미사용 IP 자동 할당, 범용 텍스트 설정 생성,
            이력 관리와 통계 조회를 한 화면에서 처리합니다.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-slate-950 p-5 text-white">
              <p className="text-sm text-slate-300">자동 할당</p>
              <p className="mt-3 font-display text-3xl">Lowest IP</p>
            </div>
            <div className="rounded-3xl bg-orange-50 p-5 text-orange-900">
              <p className="text-sm text-orange-700">설정 생성</p>
              <p className="mt-3 font-display text-3xl">Template</p>
            </div>
            <div className="rounded-3xl bg-cyan-50 p-5 text-cyan-900">
              <p className="text-sm text-cyan-700">데이터 분리</p>
              <p className="mt-3 font-display text-3xl">Per User</p>
            </div>
          </div>
        </section>

        <div className="self-center">
          <LoginForm />
          <div className="mt-4 rounded-3xl border border-white/80 bg-white/80 p-4 text-sm text-slate-600">
            기본 계정: `admin / Admin1234!`, `user1 / User1234!`
          </div>
        </div>
      </div>
    </main>
  );
}
