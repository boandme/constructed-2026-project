import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import "./globals.css";

export const metadata: Metadata = {
  title: "PosiTrue: what does a positive test really mean?",
  description: "Predict, count, explain: an interactive lesson that finds which misconception you hold about positive test results and builds the natural-frequency reasoning that fixes it.",
};
export const viewport: Viewport = { themeColor: "#7c3aed", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 bg-white px-3 py-2 rounded z-50">Skip to content</a>
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
          <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-semibold tracking-tight"><Logo />PosiTrue</Link>
            <ul className="flex items-center gap-0.5 text-sm sm:gap-1 sm:text-[15px]">
              {[["/learn", "Learn"], ["/sandbox", "Sandbox"], ["/teachers", "For teachers"]].map(([h, l]) => (
                <li key={h}><Link className="rounded-md px-2 py-1.5 hover:bg-brand-soft sm:px-3" href={h}>{l}</Link></li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-line bg-white">
          <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-muted">
            <p>PosiTrue teaches reasoning with illustrative numbers. It doesn&apos;t interpret anyone&apos;s real test result; ask a clinician about yours.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
