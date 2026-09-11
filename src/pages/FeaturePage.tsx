import { Link, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SpaceBackground from "@/components/SpaceBackground";
import SEO from "@/components/SEO";
import NotFound from "@/pages/NotFound";
import { getFeaturePage } from "@/data/featurePages";

const SITE = "https://www.spaceforge.in";

const FeaturePage = () => {
  const { pathname } = useLocation();
  const page = getFeaturePage(pathname.replace(/^\/+|\/+$/g, ""));

  if (!page) return <NotFound />;


  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "SpaceForge", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Platform", item: `${SITE}/platform` },
      { "@type": "ListItem", position: 3, name: page.h1, item: `${SITE}${page.path}` },
    ],
  };

  return (
    <div className="min-h-screen bg-background relative">
      <SEO title={page.title} description={page.description} canonicalPath={page.path} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <SpaceBackground variant="horizon" />
      <Navbar />
      <main className="relative z-10 pt-24 pb-20">
        <article className="container mx-auto px-6 max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">SpaceForge</Link>
            <span className="mx-2">/</span>
            <Link to="/platform" className="hover:text-foreground">Platform</Link>
          </nav>

          <h1 className="text-4xl font-extrabold text-foreground mb-5 tracking-tight">{page.h1}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-10">{page.intro}</p>

          {page.sections.map((s) => (
            <section key={s.heading} className="mb-10">
              <h2 className="text-2xl font-bold text-foreground mb-3">{s.heading}</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">{s.body}</p>
              {s.bullets && (
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="border-t border-border pt-8">
            <h2 className="text-xl font-bold text-foreground mb-3">Explore more of SpaceForge</h2>
            <p className="text-muted-foreground leading-relaxed">
              Continue with{" "}
              {page.related.map((r, i) => (
                <span key={r.href}>
                  <Link to={r.href} className="text-primary hover:underline">{r.label}</Link>
                  {i < page.related.length - 1 ? ", " : ""}
                </span>
              ))}
              , or read{" "}
              <Link to="/about-spaceforge" className="text-primary hover:underline">what SpaceForge is</Link>{" "}
              and about{" "}
              <Link to="/founder" className="text-primary hover:underline">Benadict Francis, founder and developer of SpaceForge</Link>.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default FeaturePage;
