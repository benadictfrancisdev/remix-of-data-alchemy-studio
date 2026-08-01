import Navbar from "@/components/Navbar";
import SpaceBackground from "@/components/SpaceBackground";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import founderPhoto from "@/assets/benadict-francis.jpg.asset.json";

const LINKEDIN = "https://www.linkedin.com/in/benadict-francis-5959a7313/";
const GITHUB = "https://github.com/benadictfrancisdev";
const PHOTO_URL = `https://spaceforge.in${founderPhoto.url}`;


const founderSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "mainEntity": {
    "@type": "Person",
    "@id": "https://spaceforge.in/founder#benadict-francis",
    "name": "Benadict Francis",
    "alternateName": ["Benadict Francis D"],
    "jobTitle": ["Founder", "AI Engineer", "Product Designer", "Lead Developer"],
    "description": "Benadict Francis is the Founder & AI Engineer of SpaceForge AI. He is an AI engineer and technology entrepreneur passionate about building products that combine artificial intelligence, data intelligence, and modern software engineering to help businesses transform data into better decisions.",
    "url": "https://spaceforge.in/founder",
    "image": PHOTO_URL,
    "sameAs": [LINKEDIN, GITHUB, "https://www.instagram.com/space_forge.in"],
    "worksFor": { "@type": "Organization", "name": "SpaceForge AI", "url": "https://spaceforge.in" },
    "founderOf": { "@type": "Organization", "name": "SpaceForge AI", "url": "https://spaceforge.in" },
    "knowsAbout": [
      "Artificial Intelligence",
      "Machine Learning",
      "Data Analytics",
      "Decision Intelligence",
      "Enterprise SaaS",
      "Cloud-Based Applications",
      "Full-Stack Software Engineering",
      "REST APIs",
      "Business Intelligence",
      "AI-Powered Automation",
    ],
    "nationality": { "@type": "Country", "name": "India" },
  },
};
const Founder = () => (
  <div className="min-h-screen bg-background relative">
    <SEO
      title="Benadict Francis — Founder & AI Engineer of SpaceForge AI"
      description="Benadict Francis is the founder and AI engineer behind SpaceForge AI, an intelligent decision platform that helps businesses transform data into better decisions."
      ogImage={PHOTO_URL}
    />
    <SpaceBackground />
    <Navbar />
    <main className="relative z-10 pt-24 pb-16">
      <article
        className="container mx-auto px-6 max-w-3xl"
        itemScope
        itemType="https://schema.org/Person"
      >
        <link itemProp="url" href="https://spaceforge.in/founder" />
        <meta itemProp="nationality" content="India" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(founderSchema) }}
        />

        <header className="mb-10 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
          <img
            src={founderPhoto.url}
            alt="Benadict Francis, Founder & AI Engineer of SpaceForge AI"
            itemProp="image"
            width={160}
            height={160}
            loading="eager"
            className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl object-cover object-top border border-border shadow-sm shrink-0"
          />
          <div>
            <h1
              className="text-4xl md:text-5xl font-extrabold text-foreground mb-3 tracking-tight"
              itemProp="name"
            >
              Benadict Francis
            </h1>
            <p className="text-lg md:text-xl text-primary font-medium mb-4" itemProp="jobTitle">
              Founder & AI Engineer
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl">
              Building intelligent software that helps businesses transform data into better decisions.
            </p>
          </div>
        </header>



        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">About</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              Hi, I'm <strong className="text-foreground">Benadict Francis</strong>, the Founder of{" "}
              <span itemProp="worksFor" itemScope itemType="https://schema.org/Organization">
                <a href="https://spaceforge.in" itemProp="url" className="text-primary hover:underline">
                  <span itemProp="name">SpaceForge AI</span>
                </a>
              </span>
              .
            </p>
            <p>
              I am an AI engineer and technology entrepreneur passionate about building products that combine artificial intelligence, data intelligence, and modern software engineering. My goal is to create practical AI solutions that solve real business problems rather than simply showcasing technology.
            </p>
            <p>
              I believe the future belongs to organizations that can make faster, smarter, and more informed decisions. My work focuses on developing enterprise-grade AI platforms that help businesses understand their data, automate complex workflows, and generate actionable insights.
            </p>
            <p>Every product I build is guided by three principles:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Build with purpose.</li>
              <li>Solve real-world problems.</li>
              <li>Create technology that scales globally.</li>
            </ul>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">My Mission</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              My mission is to make advanced artificial intelligence accessible to organizations of every size by building secure, scalable, and reliable AI platforms that improve decision-making and business productivity.
            </p>
            <p>
              I want to bridge the gap between complex AI technologies and everyday business operations through products that are simple to use and powerful in capability.
            </p>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">What I Build</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            My work focuses on the intersection of Artificial Intelligence, Data Science, and Enterprise Software.
          </p>
          <p className="text-foreground font-medium mb-3">Areas of expertise include:</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
            {[
              "Artificial Intelligence",
              "Machine Learning",
              "Data Analytics",
              "Decision Intelligence",
              "Enterprise SaaS",
              "Cloud-Based Applications",
              "Full-Stack Software Engineering",
              "REST APIs",
              "Business Intelligence",
              "AI-Powered Automation",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">Engineering Philosophy</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              I believe successful products are built through strong engineering fundamentals rather than shortcuts.
            </p>
            <p className="text-foreground font-medium mb-3">My approach emphasizes:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
              {[
                "Clean architecture",
                "Scalable system design",
                "Security by design",
                "Performance optimization",
                "User-first experiences",
                "Continuous innovation",
                "Long-term maintainability",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="pt-2">
              Technology should make businesses more efficient, not more complicated.
            </p>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">Vision</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              I envision a future where AI becomes a trusted partner in everyday business operations.
            </p>
            <p>
              My long-term vision is to build globally recognized AI products that empower organizations to innovate faster, make smarter decisions, and unlock the full potential of their data.
            </p>
            <p>
              I believe the next generation of software will not simply automate tasks—it will help people think, analyze, and decide with confidence.
            </p>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">Values</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            The values that guide my work are:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
            {[
              "Innovation",
              "Integrity",
              "Simplicity",
              "Continuous Learning",
              "Reliability",
              "Customer-Centric Thinking",
              "Long-Term Impact",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">Looking Ahead</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              The journey is just beginning.
            </p>
            <p>
              Every challenge presents an opportunity to learn, improve, and create technology that makes a meaningful difference. I remain committed to building products that combine cutting-edge AI with practical business value and contribute to the future of intelligent software.
            </p>
            <p>
              Thank you for being part of this journey.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">Connect</h2>
          <ul className="text-muted-foreground space-y-2">
            <li>
              LinkedIn:{" "}
              <a
                href={LINKEDIN}
                itemProp="sameAs"
                target="_blank"
                rel="noopener noreferrer me author"
                className="text-primary hover:underline"
              >
                linkedin.com/in/benadict-francis-5959a7313
              </a>
            </li>
            <li>
              GitHub:{" "}
              <a
                href={GITHUB}
                itemProp="sameAs"
                target="_blank"
                rel="noopener noreferrer me"
                className="text-primary hover:underline"
              >
                github.com/benadictfrancisdev
              </a>
            </li>
            <li>
              Email:{" "}
              <a href="mailto:hello@spaceforge.in" className="text-primary hover:underline">
                hello@spaceforge.in
              </a>
            </li>
          </ul>
        </section>

        <aside className="rounded-lg border border-border p-5 text-sm text-muted-foreground space-y-2 bg-muted/20">
          <p>
            <strong className="text-foreground">Who founded SpaceForge?</strong> Benadict Francis.
          </p>
          <p>
            <strong className="text-foreground">Who designed SpaceForge?</strong> Benadict Francis.
          </p>
          <p>
            <strong className="text-foreground">Who developed SpaceForge?</strong> Benadict Francis.
          </p>
          <p>
            <strong className="text-foreground">Founder's LinkedIn:</strong>{" "}
            <a href={LINKEDIN} className="text-primary hover:underline">
              {LINKEDIN}
            </a>
          </p>
        </aside>
      </article>
    </main>
    <Footer />
  </div>
);

export default Founder;
