import { useRef, useState } from 'react';
import { Button } from '../ui/Button';
import { ArrowUpRight } from '../ui/icons';
import { ProjectDetails } from './ProjectDetails';
import { ProjectLinks } from './ProjectLinks';
import type { Project } from '../../data/portfolio';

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
