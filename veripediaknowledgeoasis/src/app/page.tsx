import { SiteHeader } from "@/components/SiteHeader";
import { Hero } from "@/components/Hero";
import { ConciergePanel } from "@/components/ConciergePanel";

export default function Home() {
  return (
    <div className="h-screen w-full flex bg-oasis-bg text-oasis-ink overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0 overflow-auto">
        <SiteHeader />
        <Hero />
      </div>
      <ConciergePanel variant="landing" />
    </div>
  );
}
