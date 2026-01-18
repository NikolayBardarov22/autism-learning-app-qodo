import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BrightMind - Autism Learning App",
  description:
    "An interactive, voice-enabled learning app with a premium design for children with autism.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-full bg-slate-50 text-slate-800`}
      >
        <div className="relative min-h-screen">
          {/* Decorative background gradients */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-br from-amber-200/60 via-sky-200/60 to-indigo-200/60 blur-3xl" />
            <div className="absolute -bottom-40 -right-20 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-rose-200/50 via-amber-200/50 to-sky-200/50 blur-3xl" />
          </div>

          <main className="relative z-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-10">
              {children}
            </div>
          </main>

          <footer className="relative z-10 py-6 text-center text-xs text-slate-600/80">
            Built with care for calm, joyful learning.
          </footer>
        </div>
      </body>
    </html>
  );
}
