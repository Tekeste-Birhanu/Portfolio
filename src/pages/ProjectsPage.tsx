import { portfolioData } from '../data/portfolio';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { Button } from '../components/ui/Button';
import { Heading } from '../components/ui/Heading';
import { ProjectCard } from '../components/projects/ProjectCard';

export function ProjectsPage() {
  const { projectContent, projects } = portfolioData;
  return (
    <div className="pt-[var(--header-height)]"><SiteHeader active="projects" allProjects />
      <main className="all-projects-page mx-auto grid w-full grid-cols-1 justify-items-stretch gap-4 px-4 py-6 min-[48rem]:max-w-[1200px] min-[48rem]:grid-cols-1 min-[48rem]:justify-items-start min-[48rem]:gap-[clamp(24px,3vw,56px)] min-[48rem]:px-16 min-[48rem]:py-[clamp(24px,4vw,72px)]">
        <div className="flex min-w-0 items-center gap-4">
          <Button href="/#projects" className="relative h-11 w-11 !min-h-11 !border-0 !bg-transparent !p-0 before:absolute before:inset-1 before:rounded-full before:border before:border-accent/50 before:content-['']" aria-label="Back to projects">
            <svg aria-hidden="true" className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>
          </Button>
          <Heading as="h1" className="min-w-0 text-[length:var(--heading-size)] desktop:text-[44px]">{projectContent.allTitle}</Heading>
        </div>
        <div className="grid w-full grid-cols-1 gap-4 min-[48rem]:grid-cols-2 min-[64.0625rem]:grid-cols-3 min-[48rem]:gap-6">
          {projects.map((project) => <ProjectCard key={project.name} project={project} />)}
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
