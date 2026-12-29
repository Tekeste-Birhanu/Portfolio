import { portfolioData } from '../../data/portfolio';
import { Card } from '../ui/Card';
import { Heading } from '../ui/Heading';
import { Tag } from '../ui/Tag';
import { CalendarIcon } from '../ui/icons';

export function About() {
  const { about } = portfolioData;
  return (
    <section id="about" className="portfolio-section flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 min-[48rem]:py-3 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] desktop:min-h-svh desktop:pb-6 desktop:pt-[74px]" aria-labelledby="about-title"><div className="section-inner mx-auto w-full px-4 min-[48rem]:max-w-[1200px] min-[48rem]:px-16">
      <Heading as="h2" id="about-title" className="text-[length:var(--heading-size)] desktop:text-[44px]">{about.title}</Heading>
      <div className="mt-6 grid grid-cols-1 items-stretch gap-4 min-[48rem]:grid-cols-3 min-[48rem]:gap-6">
        <Card className="p-4 text-muted desktop:p-6 [&_p]:text-[17px] max-mobile:[&_p]:text-lg">
          <Heading as="h3" className="text-2xl font-bold leading-tight text-copy">{about.identity.title}</Heading>
          <h4 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-accent">Profile</h4>
          <div className="mt-4 [&>p]:m-0 [&>p+p]:mt-2">
            <p className="text-[17px] font-semibold text-copy">{about.identity.name}</p>
            <p>{about.identity.description}</p>
          </div>
          <h4 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-accent">Education</h4>
          {about.education.map((item) => <div className="mt-4 [&>p]:m-0 [&>p+p]:mt-2" key={item.qualification}>
            <p className="text-[17px] font-semibold text-copy">{item.qualification}</p>
            <p>{[item.institution, item.year].filter(Boolean).join(' · ')}</p>
          </div>)}
        </Card>
        <Card className="p-4 text-muted desktop:p-6 [&_h4]:text-[13px] [&_h4]:font-semibold [&_h4]:uppercase [&_h4]:tracking-wide [&_h4]:text-accent">
          <Heading as="h3" className="text-2xl font-bold leading-tight text-copy">{about.tools.title}</Heading>
          {about.tools.groups.map((group) => <section className="mt-4" key={group.label}>
            <h4 className="m-0 text-base font-semibold">{group.label}</h4>
            <ul className="mt-2 flex list-none flex-wrap gap-1 p-0">{group.items.map((tool) => <Tag className="bg-chip px-2 py-[3px] text-[13px] leading-[1.3]" key={tool}>{tool}</Tag>)}</ul>
          </section>)}
        </Card>
        <Card className="p-4 text-muted desktop:p-6 [&>div+div]:mt-4 [&_p]:m-0 [&_p+p]:mt-2 [&_p]:text-[17px] max-mobile:[&_p]:text-lg [&_h4]:text-[13px] [&_h4]:font-semibold [&_h4]:uppercase [&_h4]:tracking-wide [&_h4]:text-accent">
          <Heading as="h3" className="text-2xl font-bold leading-tight text-copy">{about.experience.title}</Heading>
          {about.experience.entries.map((entry, index) => <div className="mt-4" key={entry.role + index}>
            <h4 className="mt-2">{entry.group}</h4>
            <p className="text-[17px] font-semibold text-copy">{entry.role}</p>
            {(entry.organization || entry.location) && <p className="text-muted">{[entry.organization, entry.location].filter(Boolean).join(', ')}</p>}
            {entry.period && <p className="flex items-center gap-2 text-muted"><CalendarIcon className="icon h-4 w-4 flex-none text-accent" /><span>{entry.period}</span></p>}
            {entry.description && <p className="mt-2">{entry.description}</p>}
          </div>)}
        </Card>
      </div>
    </div></section>
  );
}
