import { useLayoutEffect, useRef, useState } from 'react';
import { portfolioData } from '../../data/portfolio';

export type SectionId = 'home' | 'projects' | 'about' | 'contact';

const navigationIds: SectionId[] = ['home', 'projects', 'about', 'contact'];

export function SiteHeader({ active, allProjects = false }: { active: SectionId; allProjects?: boolean }) {
  const nav = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const element = nav.current;
    if (!element) return;
    const measure = () => {
      const link = element.querySelector<HTMLElement>('[aria-current]');
      if (link) setIndicator({ left: link.offsetLeft, width: link.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [active]);
  return (
    <header className="portfolio-header pointer-events-none fixed inset-x-0 top-0 z-20 flex h-[var(--header-height)] items-center justify-center px-[var(--gutter)] pt-5 max-mobile:px-4 max-mobile:pt-0">
      <nav ref={nav} className="pointer-events-auto relative z-10 flex items-center gap-1 rounded-full border border-white/8 bg-surface/75 p-[3px] shadow-[0_8px_24px_rgb(0_0_0_/_0.22)] backdrop-blur-[12px] max-mobile:grid max-mobile:w-full max-mobile:min-w-0 max-mobile:max-w-full max-mobile:grid-cols-4 max-mobile:gap-0" aria-label={portfolioData.profile.accessibility.mainNavigation}>
        <span className="pointer-events-none absolute left-0 top-[3px] z-0 h-12 rounded-full bg-chip transition-[transform,width] duration-250 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] max-mobile:h-11" aria-hidden="true" style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }} />
        {navigationIds.map((id) => (
          <a className="relative z-[1] inline-flex min-h-12 items-center justify-center rounded-full px-6 text-[clamp(16px,1.2vw,18px)] text-muted transition-colors duration-200 hover:text-copy aria-[current]:!text-accent max-mobile:min-h-11 max-mobile:w-full max-mobile:min-w-0 max-mobile:px-0 max-mobile:text-sm" key={id} href={(allProjects ? '/' : '') + '#' + id} aria-current={active === id ? 'location' : undefined}>
            {portfolioData.profile.navigation[id]}
          </a>
        ))}
      </nav>
    </header>
  );
}
