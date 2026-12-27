import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { formatDate } from "@/lib/format";

export const CONTACT_EMAIL = "spaceforge26@gmail.com";
const LINKS = [["Privacy", "/privacy"], ["Terms", "/terms"], ["Refunds", "/refund"], ["Contact", "/contact"]] as const;

/** Shared frame for the Privacy, Terms, Refund and Contact pages. */
export default function LegalPage({ title, description, path, updated, intro, children }: {
  title: string; description: string; path: string; updated?: string; intro?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <SEO title={`${title} — SpaceForge`} description={description} />
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-5 pb-20 pt-28 sm:px-8">
        <nav aria-label="Legal pages" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {LINKS.map(([label, to]) => (
            <Link key={to} to={to} aria-current={to === path ? "page" : undefined}
              className={to === path ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}>{label}</Link>
          ))}
        </nav>
        <h1 className="sf-display mt-8 text-4xl text-foreground break-words">{title}</h1>
        {updated && <p className="mt-3 text-sm text-muted-foreground">Last updated: {formatDate(updated, { day: "numeric", month: "long", year: "numeric" })}</p>}
        {intro && <p className="mt-6 text-muted-foreground leading-relaxed">{intro}</p>}
        <div className="mt-8 space-y-8 text-muted-foreground leading-relaxed [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_ul]:mt-3 [&_ul]:space-y-2 break-words">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
