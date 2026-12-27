import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Button } from './Button';
import { ProjectCardActions } from './ProjectCard';
import { portfolioData, projectImagePath } from './data/portfolio';
import type { Project } from './data/portfolio';
import { ArrowUpRight } from './icons';
import { Heading, Tag } from './ui';

function Arrow({ direction }: { direction: 'previous' | 'next' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon" fill="none">
    <path d={direction === 'previous' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function FeaturedCard({ project }: { project: Project }) {
  const cover = project.images[0];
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
        </ul>
        <ProjectCardActions project={project} />
      </div>
    </article>
  );
}

export function FeaturedProjects() {
  const { featuredProjects, projectContent } = portfolioData;
  const track = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const pendingSlide = useRef<number | null>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const drag = useRef<{ pointer: number; x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const positions = () => {
    const element = track.current;
    if (!element) return [];
    const left = element.getBoundingClientRect().left + (parseFloat(getComputedStyle(element).scrollPaddingLeft) || 0);
    return Array.from(element.querySelectorAll<HTMLElement>('.featured-slide'),
      (slide) => slide.getBoundingClientRect().left - left + element.scrollLeft);
  };
  const nearest = () => {
    const left = track.current?.scrollLeft ?? 0;
    const stops = positions();
    return stops.reduce((best, position, index) =>
      Math.abs(position - left) < Math.abs(stops[best] - left) ? index : best, 0);
  };
  useEffect(() => () => window.clearTimeout(settleTimer.current), []);
  const settle = () => {
    window.clearTimeout(settleTimer.current);
    pendingSlide.current = null;
    setSelected(nearest());
  };
  const scheduleSettle = () => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, 180);
  };
  const onTrackScroll = () => {
    if (pendingSlide.current !== null) { scheduleSettle(); return; }
    setSelected(nearest());
  };
  const interruptSlide = () => {
    if (pendingSlide.current !== null) settle();
  };
  const goTo = (index: number) => {
    const element = track.current;
    const stops = positions();
    const destination = Math.max(0, Math.min(index, stops.length - 1));
    if (!element || stops[destination] === undefined) return;
    pendingSlide.current = destination;
    setSelected(destination);
    scheduleSettle();
    element.scrollTo({
      left: stops[destination],
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('dialog')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    goTo((pendingSlide.current ?? nearest()) + (event.key === 'ArrowRight' ? 1 : -1));
  };
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    interruptSlide();
    suppressClick.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { pointer: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false };
  };
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.pointer !== event.pointerId) return;
    const distance = event.clientX - state.x;
    if (!state.moved && Math.abs(distance) < 8) return;
    if (!state.moved) {
      state.moved = true;
      suppressClick.current = true;
      event.currentTarget.dataset.dragging = 'true';
      event.currentTarget.setPointerCapture(event.pointerId);
      window.getSelection()?.removeAllRanges();
    }
    event.preventDefault();
    event.currentTarget.scrollLeft = state.scroll - distance;
  };
  const pointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointer !== event.pointerId) return;
    const moved = drag.current.moved;
    drag.current = null;
    if (moved) {
      const element = event.currentTarget;
      const destination = nearest();
      delete element.dataset.dragging;
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
      goTo(destination);
    }
  };

  return (
    <div className="grid gap-[clamp(16px,2.5vh,40px)] max-mobile:min-w-0 max-mobile:w-full max-mobile:max-w-full" onKeyDown={onKeyDown}>
      <div className="flex items-center justify-between gap-4 max-mobile:min-w-0 max-mobile:w-full max-mobile:max-w-full">
        <Heading as="h2" id="projects-title" className="text-[length:var(--heading-size)] desktop:text-[44px]">{projectContent.title}</Heading>
        <Button styleMode="tailwind" className="hidden min-h-11 gap-2 border-transparent px-2 text-accent hover:bg-transparent hover:text-copy desktop:!pr-0 desktop:inline-flex" href="/projects"><span>{projectContent.allAction}</span><ArrowUpRight className="h-[18px] w-[18px]" /></Button>
      </div>
      <div className="relative max-mobile:block max-mobile:min-w-0 max-mobile:w-full max-mobile:max-w-full">
        <Button styleMode="tailwind" className="absolute left-[-24px] top-1/2 z-[2] h-12 w-12 !min-h-12 !-translate-y-1/2 !p-0 bg-[rgb(17_21_27_/_0.78)] hover:bg-[rgb(17_21_27_/_0.9)] disabled:cursor-default disabled:!opacity-30 disabled:hover:!bg-[rgb(17_21_27_/_0.78)] max-mobile:hidden" aria-label="Previous project" disabled={selected === 0} onClick={() => goTo(selected - 1)}><Arrow direction="previous" /></Button>
      <div ref={track} className="flex min-w-0 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [overscroll-behavior-x:contain] max-mobile:min-w-0 max-mobile:w-full max-mobile:max-w-full max-mobile:overflow-x-auto max-mobile:items-stretch max-mobile:gap-3 max-mobile:pr-10" role="region" aria-label="Featured projects" tabIndex={0}
        onScroll={onTrackScroll} onWheel={interruptSlide}
        onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd}
        onPointerCancel={pointerEnd}
        onPointerLeave={(event) => { if (!drag.current?.moved) pointerEnd(event); }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (suppressClick.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}>
        {featuredProjects.map((project) => (
          <div className="featured-slide min-w-0 flex-[0_0_100%] snap-start snap-always max-mobile:flex max-mobile:flex-col max-mobile:items-stretch max-mobile:flex-[0_0_calc(100%-28px)]" key={project.name}><FeaturedCard project={project} /></div>
        ))}
      </div>
        <Button styleMode="tailwind" className="absolute right-[-24px] top-1/2 z-[2] h-12 w-12 !min-h-12 !-translate-y-1/2 !p-0 bg-[rgb(17_21_27_/_0.78)] hover:bg-[rgb(17_21_27_/_0.9)] disabled:cursor-default disabled:!opacity-30 disabled:hover:!bg-[rgb(17_21_27_/_0.78)] max-mobile:hidden" aria-label="Next project" disabled={selected >= featuredProjects.length - 1} onClick={() => goTo(selected + 1)}><Arrow direction="next" /></Button>
      </div>
    </div>
  );
}
