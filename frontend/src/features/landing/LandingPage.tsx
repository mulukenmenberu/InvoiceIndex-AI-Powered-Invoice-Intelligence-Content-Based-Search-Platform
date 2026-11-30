import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { HeroSection } from './HeroSection';
import { InteractivePlayground } from './InteractivePlayground';
import { FeaturesGrid } from './FeaturesGrid';
import { HowItWorks } from './HowItWorks';
import { DashboardPreview } from './DashboardPreview';
import { UseCases } from './UseCases';
import { PricingSection } from './PricingSection';
import { RequestDemoSection } from './RequestDemoSection';
import { Footer } from '../../components/layout/Footer';

interface LandingPageProps {
  onNavigateDashboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateDashboard }) => {
  const scrollToDemo = () => {
    const el = document.getElementById('demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar onOpenDemo={scrollToDemo} onNavigateDashboard={onNavigateDashboard} />
      <main className="flex-grow">
        <HeroSection onOpenDemo={scrollToDemo} onNavigateDashboard={onNavigateDashboard} />
        <DashboardPreview onNavigateDashboard={onNavigateDashboard} />
        <InteractivePlayground />
        <FeaturesGrid />
        <HowItWorks />
        <UseCases />
        <PricingSection onOpenDemo={scrollToDemo} onNavigateDashboard={onNavigateDashboard} />
        <RequestDemoSection />
      </main>
      <Footer />
    </div>
  );
};
