import InsightsPanel from "@/components/insights/InsightsPanel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const AnalyticsHub = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Insights | SpaceForge"
        description="Totals, changes, top and bottom categories, unusual and missing values, calculated from your data and explained in plain English."
        canonicalPath="/analytics"
      />
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-screen-xl p-4 lg:p-6"><InsightsPanel /></div>
      </main>
    </div>
  );
};

export default AnalyticsHub;
