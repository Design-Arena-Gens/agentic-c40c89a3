import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF Insight Assistant",
  description: "Analyze massive PDF libraries and ask questions with context-rich answers."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
