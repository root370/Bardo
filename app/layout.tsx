import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "བར་དོ། — 渡界 · 过渡档案",
  description:
    "藏地人文的空间叙事数字档案。世俗现实与神圣觉悟之间的中阴过渡。",
  keywords: ["西藏", "中阴", "唐卡", "神圣", "过渡", "档案"],
  openGraph: {
    title: "བར་དོ། — 渡界",
    description: "过渡档案：藏地人文",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh">
      <head>
        {/* Google Fonts via standard <link> — avoids Turbopack font module issues */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&family=Noto+Serif:ital,wght@0,400;0,700;1,400&family=JetBrains+Mono:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        {/* Leaflet CSS */}
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body className="h-screen w-screen overflow-hidden bg-black">
        {children}
      </body>
    </html>
  );
}
