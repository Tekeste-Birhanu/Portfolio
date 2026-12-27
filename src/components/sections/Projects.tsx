import { FeaturedProjects } from '../projects/FeaturedProjects';

export function Projects() {
  return (
    <section id="projects" className="portfolio-section flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 px-4 min-[48rem]:px-0 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] max-mobile:min-w-0 max-mobile:max-w-full desktop:min-h-svh desktop:pb-6 desktop:pt-[74px]" aria-labelledby="projects-title"><div className="section-inner mx-auto grid w-full min-[48rem]:max-w-[1200px] gap-[clamp(16px,2.5vh,40px)] px-0 min-[48rem]:px-16 max-mobile:min-w-0 max-mobile:max-w-full"><FeaturedProjects /></div></section>
  );
}
