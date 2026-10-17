import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono, Spectral } from "next/font/google";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const spectral = Spectral({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Veripedia Knowledge Oasis | Concitor TCG",
  description:
    "Concitor's Veripedia pairs a reasoning concierge with a just-in-time research studio — short answers first, the full picture when you want it, every claim sourced.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable} ${spectral.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-oasis-bg text-oasis-ink font-sans">
        {children}
      </body>
    </html>
  );
}
