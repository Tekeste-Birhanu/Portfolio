import { SiteHeader } from '../components/layout/SiteHeader';
import { Home } from '../components/sections/Home';
import { Projects } from '../components/sections/Projects';
import { About } from '../components/sections/About';
import { Contact } from '../components/sections/Contact';
import { useSectionNavigation } from '../hooks/useSectionNavigation';

export default function PortfolioPage() {
  const active = useSectionNavigation();

  return (
    <div className="pt-[var(--header-height)] max-mobile:pt-0 desktop:pt-0">
      <SiteHeader active={active} />
      <main className="w-full">
        <Home />
        <Projects />
        <About />
        <Contact />
      </main>
    </div>
  );
}