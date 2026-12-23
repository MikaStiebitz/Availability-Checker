import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Logo from "@/components/Logo";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Namevet",
  description: "Invent product names and check domains, app stores, web and trademark registers, in the browser or via MCP.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <header className="nav">
          <Link href="/" className="brand">
            <Logo />
            Namevet
          </Link>
          <nav aria-label="Main">
            <Link href="/">Names</Link>
            <Link href="/agents">For agents</Link>
          </nav>
        </header>
        {children}
        <footer className="foot">
          <span>A first screen, not legal advice.</span>
          <Link href="/impressum">Impressum</Link>
        </footer>
      </body>
    </html>
  );
}
