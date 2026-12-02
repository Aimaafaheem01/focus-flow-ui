
import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Focus Flow",
  description: "A cognitive load–aware study companion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={cn(
          "min-h-screen bg-paper font-sans antialiased"
        )}
        style={{
          "--font-inter": "Arial, sans-serif",
          "--font-lora": "Georgia, serif",
        } as React.CSSProperties}
      >
        {children}
      </body>
    </html>
  );
}
