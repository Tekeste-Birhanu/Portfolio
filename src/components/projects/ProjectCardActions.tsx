import { useRef, useState } from 'react';
import { Button } from '../ui/Button';
import { ArrowUpRight } from '../ui/icons';
import { ProjectDetails } from './ProjectDetails';
import { ProjectLinks } from './ProjectLinks';
import type { Project } from '../../data/portfolio';

export function ProjectCardActions({ project, compact = false }: { project: Project; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <div className={`mt-auto grid items-center gap-3 max-mobile:w-full max-mobile:grid-cols-[44px_minmax(0,1fr)] ${compact ? 'grid-cols-[44px_128px]' : 'grid-cols-[48px_180px]'}`}>
        <ProjectLinks project={project} compact={compact} />
        <Button styleMode="tailwind" variant="filled" className={`${compact ? 'h-10 w-32 !min-h-10 !rounded-xl !px-3 !text-sm desktop:!text-sm' : 'h-12 w-[180px] !min-h-12 !rounded-[14px]'} max-mobile:h-11 max-mobile:w-full max-mobile:!min-h-11 max-mobile:!rounded-xl max-mobile:px-3`} ref={trigger} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          Details <ArrowUpRight className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
        </Button>
      </div>
      {open && <ProjectDetails project={project} onClose={() => { setOpen(false); trigger.current?.focus(); }} />}
    </>
  );
}
