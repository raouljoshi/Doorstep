import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Doorstep — Last-Minute Lesson Planner",
  description:
    "AI-powered backward design lesson planning for teachers on the go",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
