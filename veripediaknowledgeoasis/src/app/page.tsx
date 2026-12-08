import { SiteHeader } from "@/components/SiteHeader";
import { Hero } from "@/components/Hero";
import { ConciergePanel } from "@/components/ConciergePanel";

export default function Home() {
  return (
    <div className="min-h-screen lg:h-screen w-full flex bg-oasis-bg text-oasis-ink lg:overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0 lg:overflow-auto">
        <SiteHeader />
        <Hero />
      </div>
      {/* Side panel needs ~400px; hidden on phones and tablets. */}
      <div className="hidden lg:flex">
        <ConciergePanel variant="landing" />
      </div>
    </div>
  );
}
