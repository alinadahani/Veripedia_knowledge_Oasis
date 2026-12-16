import type { Metadata } from "next";
import localFont from "next/font/local";
import { ConciergeProvider } from "@/components/ConciergeContext";
import "./globals.css";

// Fonts are bundled in ./fonts (Latin subset, SIL Open Font License) instead of
// next/font/google, so `npm run build` never needs to reach Google's servers.
const plexSans = localFont({
  variable: "--font-sans",
  display: "swap",
  src: [
    { path: "./fonts/IBMPlexSans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexSans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexSans-600.woff2", weight: "600", style: "normal" },
  ],
  fallback: ["system-ui", "sans-serif"],
});

const plexMono = localFont({
  variable: "--font-mono",
  display: "swap",
  src: [
    { path: "./fonts/IBMPlexMono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexMono-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexMono-600.woff2", weight: "600", style: "normal" },
  ],
  fallback: ["ui-monospace", "monospace"],
});

const spectral = localFont({
  variable: "--font-serif",
  display: "swap",
  src: [
    { path: "./fonts/Spectral-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Spectral-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Spectral-600.woff2", weight: "600", style: "normal" },
  ],
  fallback: ["Georgia", "serif"],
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
        <ConciergeProvider>{children}</ConciergeProvider>
      </body>
    </html>
  );
}
