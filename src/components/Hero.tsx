import { ArrowRight, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
export default function Hero() {
 return <section className="border-b border-border pt-32 pb-14 sm:pt-40 sm:pb-20 bg-background">
  <div className="container mx-auto px-5 sm:px-6 max-w-5xl">
   <p className="text-sm text-muted-foreground mb-4">AI Business Reporting Assistant</p>
   <h1 className="text-4xl sm:text-5xl font-semibold leading-tight text-foreground">SpaceForge</h1>
   <p className="mt-5 text-lg leading-relaxed text-muted-foreground max-w-xl">Turn spreadsheets into a clearer view of your business. Inspect your data, ask focused questions, and build reports from the findings.</p>
   <div className="flex flex-wrap gap-3 mt-7"><Button asChild size="lg"><Link to="/data-agent?demo=true&tab=upload">Try with sample data <ArrowRight className="h-4 w-4" /></Link></Button><Button asChild variant="outline" size="lg"><Link to="/overview"><Upload className="h-4 w-4" />Open workspace</Link></Button></div>
   <img src="/spaceforge-spreadsheet-to-insights.jpg" alt="SpaceForge spreadsheet analysis and reporting" className="mt-10 w-full max-w-3xl aspect-[16/7] object-cover object-top border border-border rounded-md" />
  </div>
 </section>;
}
