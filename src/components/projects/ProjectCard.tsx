import { projectImagePath } from '../../data/portfolio';
import type { Project } from '../../data/portfolio';
import { Tag } from '../ui/Tag';
import { ProjectCardActions } from './ProjectCardActions';

export function ProjectCard({ project }: { project: Project }) {
  const cover = project.images[0];
  const remainingStackCount = Math.max(0, project.stack.length - 4);
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-[18px] bg-surface">
      {cover
        ? <div className="grid aspect-[16/10] w-full place-items-center p-3"><img className="block h-full w-full rounded-[12px] border border-chip object-contain object-center" src={projectImagePath(cover.file)} alt={cover.alt} loading="lazy" /></div>
        : <div className="grid aspect-[16/10] place-items-center p-3 font-mono text-muted">{project.name}</div>}
      <div className="flex min-w-0 flex-1 flex-col items-stretch gap-4 px-5 pb-5 pt-0">
        <h3 className="m-0 font-mono text-[clamp(22px,1.8vw,30px)] font-medium leading-tight">{project.name}</h3>
        <p className="m-0 text-base text-muted">{project.description}</p>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {project.stack.slice(0, 4).map((item) => <Tag className="text-sm" key={item}>{item}</Tag>)}
          {remainingStackCount > 0 && <Tag className="text-sm" aria-label={`${remainingStackCount} more technologies`}>+{remainingStackCount}</Tag>}
        </ul>
        <ProjectCardActions project={project} compact />
      </div>
    </article>
  );
}
