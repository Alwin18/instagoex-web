import type { Metadata } from "next";
import { Noto_Sans_JP, Tenor_Sans, JetBrains_Mono } from "next/font/google";
import { SerambiProvider } from "@/components/providers/serambi-state";
import "./globals.css";

const fontSans = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontSerif = Tenor_Sans({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ['400']
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Serambi — Jejaring Sosial Indonesia",
  description: "Jejaring sosial foto dan video berlayout mobile untuk kreator Indonesia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable} bg-background text-foreground font-sans antialiased`}>
        <SerambiProvider>{children}</SerambiProvider>
      </body>
    </html>
  );
}
