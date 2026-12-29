import { Button } from '../ui/Button';
import { ArrowUpRight, GitHubIcon } from '../ui/icons';
import type { Project } from '../../data/portfolio';

export function ProjectLinks({ project, compact = false }: { project: Project; compact?: boolean }) {
  return (
    <>
      {project.liveUrl && <Button styleMode="tailwind" className="col-span-full w-max" href={project.liveUrl} variant="filled" target="_blank" rel="noreferrer">Live <ArrowUpRight className="h-5 w-5" /></Button>}
      {project.repoUrl && <Button styleMode="tailwind" className={compact ? 'h-11 w-11 !min-h-11 !rounded-xl !p-0' : 'h-12 w-12 !min-h-12 !rounded-[14px] !p-0'} href={project.repoUrl} aria-label="Source code" title="Source code" target="_blank" rel="noreferrer"><GitHubIcon /></Button>}
    </>
  );
}
