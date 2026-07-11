import HeaderV2 from "@/components/landing/v2/HeaderV2";
import HeroV2 from "@/components/landing/v2/HeroV2";
import CompaniesMarquee from "@/components/landing/v2/CompaniesMarquee";
import FeatureGrid from "@/components/landing/v2/FeatureGrid";
import CodingGames from "@/components/landing/v2/CodingGames";
import Hackathons from "@/components/landing/v2/Hackathons";
import LiveLeaderboard from "@/components/landing/v2/LiveLeaderboard";
import TestimonialsV2 from "@/components/landing/v2/TestimonialsV2";
import PricingV2 from "@/components/landing/v2/PricingV2";
import FAQV2 from "@/components/landing/v2/FAQV2";
import FooterV2 from "@/components/landing/v2/FooterV2";
import ChatWidget from "@/components/ChatWidget";

const Index = () => {
  return (
    <main className="min-h-screen bg-background text-foreground relative overflow-x-clip">
      <HeaderV2 />
      <HeroV2 />
      <CompaniesMarquee />
      <FeatureGrid />
      <CodingGames />
      <Hackathons />
      <LiveLeaderboard />
      <TestimonialsV2 />
      <PricingV2 />
      <FAQV2 />
      <FooterV2 />
      <ChatWidget />
    </main>
  );
};

export default Index;
