import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ValueProposition } from "@/components/ValueProposition";
import { HowItWorks } from "@/components/HowItWorks";
import { Services } from "@/components/Services";
import { WhyChooseUs } from "@/components/WhyChooseUs";
import { Pricing } from "@/components/Pricing";
import { ToolsIntegration } from "@/components/ToolsIntegration";
import { Testimonials } from "@/components/Testimonials";
import { FAQ } from "@/components/FAQ";
import { CaseStudies } from "@/components/CaseStudies";
import { Blog } from "@/components/Blog";
import { FinalCTA } from "@/components/FinalCTA";
import { SEO } from "@/components/SEO";
import { StructuredData } from "@/components/StructuredData";

const Index = () => {
  return (
    <>
      <SEO />
      <StructuredData type="Organization" />
      <StructuredData type="WebSite" />
      <main className="min-h-screen overflow-x-hidden">
      <Navbar />
      <Hero />
      {/* <ValueProposition /> */}
      <HowItWorks />
      <Services />
      {/* <WhyChooseUs /> */}
      <Pricing />
      <ToolsIntegration />
      <Testimonials />
      <Blog />
      <CaseStudies />
      <FAQ />
      
      <FinalCTA /> 
    </main>
    </>
  );
};

export default Index;