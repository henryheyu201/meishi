import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "梅事 — 传统文化观照体验",
  description:
    "结合梅花易数卦象与 AI 解读的传统文化观照体验。仅供文化体验与自我反思参考。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-dvh">
        <main className="min-h-dvh">{children}</main>
      </body>
    </html>
  );
}
