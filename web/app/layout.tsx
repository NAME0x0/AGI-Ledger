import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollProgress } from "@/components/ScrollProgress";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-serif", subsets: ["latin"] });

const REPO = "https://github.com/NAME0x0/AGI-Ledger";

export const metadata: Metadata = {
  title: "AGI-Ledger — an observatory of human belief about AGI",
  description:
    "A version-controlled, permanent record of what humanity believes AGI should be. Each belief, a star. On the record, before it arrives.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="relative min-h-[100dvh]">
        <SmoothScroll />

        {/* calm atmosphere for reading surfaces (the map renders its own scene) */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="grain absolute inset-0" />
          <div
            className="absolute left-1/2 top-[-160px] h-[520px] w-[920px] -translate-x-1/2 rounded-full blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgba(52,211,154,0.08), transparent 70%)" }}
          />
        </div>

        <ScrollProgress />

        <header className="fixed top-0 left-0 z-40 w-full border-b border-line/60 bg-background/40 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-3">
            <Link href="/" className="font-mono text-sm font-medium tracking-tight">
              <span className="text-accent">AGI</span>·LEDGER
            </Link>
            <nav className="flex items-center gap-4 font-mono text-xs">
              <a href={REPO} className="text-muted transition-colors hover:text-foreground">
                Source
              </a>
              <a
                href={REPO}
                className="rounded-full border border-line px-3 py-1.5 transition-colors hover:border-accent/60 hover:text-accent"
              >
                Add take
              </a>
            </nav>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}
