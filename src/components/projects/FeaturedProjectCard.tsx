import { projectImagePath } from '../../data/portfolio';
import type { Project } from '../../data/portfolio';
import { Tag } from '../ui/Tag';
import { ProjectCardActions } from './ProjectCardActions';

export function FeaturedProjectCard({ project }: { project: Project }) {
  const cover = project.images[0];
  const remainingStackCount = Math.max(0, project.stack.length - 4);
  return (
    <article className="grid h-[65svh] grid-cols-[65%_minmax(0,1fr)] overflow-hidden rounded-[18px] bg-surface max-mobile:flex max-mobile:h-full max-mobile:min-h-0 max-mobile:flex-col">
      <div className="relative min-h-0 p-6 max-mobile:contents">
        <div className="grid h-full min-h-0 w-full place-items-center max-mobile:contents">{cover
          ? <img className="block h-full w-full object-contain object-center desktop:rounded-[12px] desktop:border desktop:border-chip max-mobile:h-auto max-mobile:max-h-none max-mobile:aspect-auto" src={projectImagePath(cover.file)} alt={cover.alt} draggable={false} />
          : <div className="grid h-full w-full place-items-center font-mono text-muted">{project.name}</div>}</div>
      </div>
      <div className="flex min-w-0 flex-col items-start justify-center gap-4 p-6 desktop:[&>div]:!mt-2 max-mobile:flex-1 max-mobile:gap-2.5 max-mobile:p-4">
        <h3 className="m-0 font-mono text-[clamp(22px,1.8vw,30px)] font-medium leading-tight max-mobile:text-xl">{project.name}</h3>
        <p className="m-0 text-muted max-mobile:text-base">{project.description}</p>
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {project.stack.slice(0, 4).map((item) => <Tag className="px-2 text-[clamp(12px,1.15vw,16px)] max-mobile:h-7 max-mobile:px-2 max-mobile:text-[13px] max-mobile:leading-7" key={item}>{item}</Tag>)}
          {remainingStackCount > 0 && <Tag className="px-2 text-[clamp(12px,1.15vw,16px)] max-mobile:h-7 max-mobile:px-2 max-mobile:text-[13px] max-mobile:leading-7" aria-label={`${remainingStackCount} more technologies`}>+{remainingStackCount}</Tag>}
        </ul>
        <ProjectCardActions project={project} />
      </div>
    </article>
  );
}
