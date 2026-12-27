import { useEffect, useRef, useState } from 'react';
import { Button } from './Button';
import { projectImagePath } from './data/portfolio';
import type { Project } from './data/portfolio';
import { ArrowUpRight, CloseIcon, GitHubIcon } from './icons';
import { Tag } from './ui';

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.liveUrl && <Button styleMode="tailwind" className="col-span-full w-max" href={project.liveUrl} variant="filled" target="_blank" rel="noreferrer">Live <ArrowUpRight className="h-5 w-5" /></Button>}
      {project.repoUrl && <Button styleMode="tailwind" className="h-12 w-12 !min-h-12 !rounded-[14px] !p-0" href={project.repoUrl} aria-label="Source code" title="Source code" target="_blank" rel="noreferrer"><GitHubIcon /></Button>}
    </>
  );
}

export function ProjectCardActions({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <div className="mt-auto grid grid-cols-[48px_180px] items-center gap-3 max-mobile:w-full max-mobile:grid-cols-[44px_minmax(0,1fr)]">
        <ProjectLinks project={project} />
        <Button styleMode="tailwind" variant="filled" className="h-12 w-[180px] !min-h-12 !rounded-[14px] max-mobile:h-11 max-mobile:w-full max-mobile:!min-h-11 max-mobile:!rounded-xl max-mobile:px-3" ref={trigger} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          Details <ArrowUpRight className="h-5 w-5" />
        </Button>
      </div>
      {open && <ProjectDetails project={project} onClose={() => { setOpen(false); trigger.current?.focus(); }} />}
    </>
  );
}

export function ProjectDetails({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [gallery, setGallery] = useState({ index: 0, previous: -1, direction: 1, revision: 0 });
  const image = project.images[gallery.index];
  const previousImage = project.images[gallery.previous];
  const changeImage = (direction: number) => {
    setGallery((current) => {
      const index = Math.max(0, Math.min(project.images.length - 1, current.index + direction));
      if (index === current.index) return current;
      return { index, previous: current.index, direction, revision: current.revision + 1 };
    });
  };
  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (element && !element.open) element.showModal();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog ref={dialog} className="fixed inset-0 m-auto max-h-[90svh] w-[min(1000px,calc(100%-48px))] max-w-none overflow-auto rounded-[var(--radius)] border border-chip bg-surface p-0 text-copy [scrollbar-width:none] backdrop:bg-black/75 max-mobile:h-dvh max-mobile:max-h-dvh max-mobile:w-full max-mobile:rounded-none max-mobile:border-0" aria-labelledby="project-dialog-title" onClose={onClose}
      onKeyDown={(event) => {
        if (project.images.length < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        event.stopPropagation();
        changeImage(event.key === 'ArrowRight' ? 1 : -1);
      }}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="sticky top-0 z-[1] flex items-center justify-between gap-4 bg-surface px-[clamp(16px,3vw,40px)] py-2">
        <h2 id="project-dialog-title" className="m-0 font-mono text-[clamp(22px,1.8vw,30px)] font-medium leading-tight">{project.name}</h2>
        <Button className="h-12 w-12 !min-h-12 !border-0 !bg-transparent !p-0 hover:!bg-transparent" aria-label="Close" autoFocus onClick={() => dialog.current?.close()}><CloseIcon /></Button>
      </div>
      <div className="grid min-w-0 gap-6 px-[clamp(16px,3vw,40px)] pb-[clamp(16px,3vw,40px)] pt-2 max-mobile:gap-4 max-mobile:px-4 max-mobile:pb-6">
        {image && <div className="relative grid min-w-0 gap-4">
          <div className={`relative h-[55svh] touch-pan-y overflow-hidden rounded-2xl bg-background max-mobile:h-[min(28svh,220px)] ${gallery.direction > 0 ? 'forward' : 'backward'}`}
            onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
            onTouchEnd={(event) => {
              const start = touchStart.current;
              touchStart.current = null;
              if (!start || project.images.length < 2) return;
              const dx = event.changedTouches[0].clientX - start.x;
              const dy = event.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) changeImage(dx < 0 ? 1 : -1);
            }} onTouchCancel={() => { touchStart.current = null; }}>
            {previousImage && <img className="absolute inset-0 h-full w-full bg-background object-contain [animation:dialog-image-out_280ms_var(--ease-out,ease-out)_both]" src={projectImagePath(previousImage.file)} alt="" aria-hidden="true" draggable={false} />}
            <img key={gallery.revision} className={`absolute inset-0 h-full w-full bg-background object-contain ${gallery.revision ? '[animation:dialog-image-in_280ms_var(--ease-out,ease-out)_both]' : ''}`}
              src={projectImagePath(image.file)} alt={image.alt} draggable={false}
              onAnimationEnd={() => setGallery((current) => current.revision === gallery.revision ? { ...current, previous: -1 } : current)} />
          </div>
          {project.images.length > 1 && ([-1, 1] as const).map((direction) =>
            <Button key={direction} styleMode="tailwind" className={`absolute top-1/2 !h-11 !min-h-11 !w-11 !-translate-y-1/2 !p-0 bg-[rgb(17_21_27_/_0.78)] hover:bg-[rgb(17_21_27_/_0.9)] disabled:cursor-default disabled:!opacity-30 disabled:hover:!bg-[rgb(17_21_27_/_0.78)] ${direction < 0 ? 'left-2' : 'right-2'}`}
              aria-label={direction < 0 ? 'Previous image' : 'Next image'} disabled={direction < 0 ? gallery.index === 0 : gallery.index === project.images.length - 1} onClick={() => changeImage(direction)}>
              <svg aria-hidden="true" className="icon" viewBox="0 0 24 24" fill="none">
                <path d={direction < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
          )}
        </div>}
        <p className="m-0 text-muted">{project.description}</p>
        {project.highlights.length > 0 && <section>
          <h3 className="m-0 font-mono text-[clamp(22px,1.8vw,30px)] font-medium leading-tight">Highlights</h3>
          <ul className="mt-3 list-disc pl-6 [&>li+li]:mt-2">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>}
        {project.stack.length > 0 && <section>
          <h3 className="m-0 font-mono text-[clamp(22px,1.8vw,30px)] font-medium leading-tight">Stack</h3>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{project.stack.map((item) => <Tag key={item}>{item}</Tag>)}</ul>
        </section>}
        {(project.liveUrl || project.repoUrl) && <div className="flex flex-wrap items-center gap-3"><ProjectLinks project={project} /></div>}
      </div>
    </dialog>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const cover = project.images[0];
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-[18px] bg-surface">
      {cover
        ? <div className="grid aspect-[16/10] w-full place-items-center p-3"><img className="block h-full w-full rounded-[12px] border border-chip object-contain object-center" src={projectImagePath(cover.file)} alt={cover.alt} loading="lazy" /></div>
        : <div className="grid aspect-[16/10] place-items-center p-3 font-mono text-muted">{project.name}</div>}
      <div className="flex min-w-0 flex-1 flex-col items-stretch gap-4 px-5 pb-5 pt-0">
        <h3 className="m-0 font-mono text-[clamp(22px,1.8vw,30px)] font-medium leading-tight">{project.name}</h3>
        <p className="m-0 text-base text-muted">{project.description}</p>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{project.stack.slice(0, 3).map((item) => <Tag className="text-sm" key={item}>{item}</Tag>)}</ul>
        <ProjectCardActions project={project} />
      </div>
    </article>
  );
}
