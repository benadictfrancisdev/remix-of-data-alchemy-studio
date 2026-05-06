import { lazy, Suspense } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SpaceBackground from "@/components/SpaceBackground";
import SEO from "@/components/SEO";

const Features = lazy(() => import("@/components/Features"));
const PainPoints = lazy(() => import("@/components/PainPoints"));
const Integrations = lazy(() => import("@/components/Integrations"));
const CTASection = lazy(() => import("@/components/CTASection"));
const Footer = lazy(() => import("@/components/Footer"));
const ExitIntentPopup = lazy(() => import("@/components/ExitIntentPopup"));

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <SEO
        title="AI CFO for Indian SMBs | SpaceForge — Predict Cashflow, Reduce Risk, Increase Profit"
        description="SpaceForge is an AI-powered CFO for Indian businesses. Predict cash flow, detect revenue risks, track unpaid invoices, and make smarter financial decisions automatically."
      />
      <SpaceBackground />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <Suspense fallback={null}>
          <Features />
          <PainPoints />
          <Integrations />
          <CTASection />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
        <ExitIntentPopup />
      </Suspense>
    </div>
  );
};

export default Index;
