import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import "./globals.css";

const atkinson = localFont({ src: "./fonts/atkinson-next.woff2", weight: "200 800", variable: "--font-atkinson", display: "swap" });
const atkinsonMono = localFont({ src: "./fonts/atkinson-mono.woff2", weight: "200 800", variable: "--font-atkinson-mono", display: "swap" });

const TITLE = "PosiTrue: what does a positive test really mean?";
const DESCRIPTION = "Predict, count, explain: an interactive lesson that finds which misconception you hold about positive test results and builds the natural-frequency reasoning that fixes it.";
// absolute links for link previews (chat apps and email show the title, the description and a picture of the landing page)
export const metadata: Metadata = {
  metadataBase: new URL("https://boandme.github.io/positrue/"),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", url: "./", images: [{ url: "og.png", width: 1200, height: 630, alt: "The PosiTrue home page" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["og.png"] },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${atkinson.variable} ${atkinsonMono.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only bg-paper px-4 py-2 font-bold focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50">Skip to content</a>
        <header className="border-b-2 border-ink bg-paper">
          <nav aria-label="Main" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-xl font-extrabold hover:underline"><Logo />PosiTrue</Link>
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-bold sm:gap-x-6 sm:text-base">
              {[["/learn", "Lesson", "Lesson"], ["/challenge", "What would it take?", "Challenge"], ["/sandbox", "Sandbox", "Sandbox"], ["/teachers", "Teachers", "Teachers"], ["/teachers/worksheet", "Worksheet", "Sheet"]].map(([h, l, short]) => (
                <li key={h}><Link className="inline-block py-2 underline-offset-4 hover:text-pen hover:underline" href={h}><span className="hidden sm:inline">{l}</span><span className="sm:hidden">{short}</span></Link></li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-6 text-[15px] text-muted">
            <p>PosiTrue teaches reasoning with illustrative numbers. It doesn&apos;t interpret anyone&apos;s real test result; ask a clinician about yours.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
