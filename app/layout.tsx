import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IP Manager",
  description: "사내 IP 대역 관리 및 설정 템플릿 자동 생성 서비스"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
