import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Game Zone",
  description: "A browser-based multi-game hub with six playable local games.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
