import { lazy, Suspense } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SpaceBackground from "@/components/SpaceBackground";
import SEO from "@/components/SEO";

const ADASection = lazy(() => import("@/components/ADASection"));
const ADAFutureSection = lazy(() => import("@/components/ADAFutureSection"));
const SpaceBotSection = lazy(() => import("@/components/SpaceBotSection"));
const CognitiveLayersSection = lazy(() => import("@/components/CognitiveLayersSection"));
const DemoSection = lazy(() => import("@/components/DemoSection"));
const Features = lazy(() => import("@/components/Features"));
const WhySpaceForge = lazy(() => import("@/components/WhySpaceForge"));
const PainPoints = lazy(() => import("@/components/PainPoints"));
const HowItWorks = lazy(() => import("@/components/HowItWorks"));
const Integrations = lazy(() => import("@/components/Integrations"));
const IndianAdvantage = lazy(() => import("@/components/IndianAdvantage"));
const IndustryTemplates = lazy(() => import("@/components/IndustryTemplates"));
const CTASection = lazy(() => import("@/components/CTASection"));
const Footer = lazy(() => import("@/components/Footer"));
const SocialProofBanner = lazy(() => import("@/components/SocialProofBanner"));
const EmailCapture = lazy(() => import("@/components/EmailCapture"));
const ReferralProgram = lazy(() => import("@/components/ReferralProgram"));
const LiveUserCount = lazy(() => import("@/components/LiveUserCount"));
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
          <SocialProofBanner />
          <DemoSection />
          <Features />
          <IndustryTemplates />
          <EmailCapture />
          <ADASection />
          <ADAFutureSection />
          <SpaceBotSection />
          <CognitiveLayersSection />
          <WhySpaceForge />
          <PainPoints />
          <HowItWorks />
          <Integrations />
          <IndianAdvantage />
          <ReferralProgram />
          <CTASection />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
        <LiveUserCount />
        <ExitIntentPopup />
      </Suspense>
    </div>
  );
};

export default Index;
