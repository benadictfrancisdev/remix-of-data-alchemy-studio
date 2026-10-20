import { lazy, Suspense } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SEO from "@/components/SEO";

const LandingSections = lazy(() => import("@/components/LandingSections"));
const Footer = lazy(() => import("@/components/Footer"));
const ExitIntentPopup = lazy(() => import("@/components/ExitIntentPopup"));

const Index = () => {
  return (
    <div className="sf-home min-h-screen bg-background relative overflow-hidden">
      <SEO
        title="SpaceForge — AI Business Intelligence & Decision Intelligence Platform"
        description="SpaceForge turns spreadsheets and business data into dashboards, forecasts, anomaly alerts and board-ready reports. AI business intelligence for finance, operations and data teams."
      />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <Suspense fallback={null}>
          <LandingSections />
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
