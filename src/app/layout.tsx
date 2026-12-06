import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppContext";

export const metadata: Metadata = {
  title: "香港智障人士乒乓球 C隊綜合管理系統 | HKSAPID TTC",
  description: "香港智障人士乒乓球 C隊課堂簽到、請假、遲到通知及教練點名管理系統",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-HK">
      <body className="min-h-screen antialiased pb-24 md:pb-8">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
