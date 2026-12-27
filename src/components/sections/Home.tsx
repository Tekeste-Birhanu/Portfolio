import { imagePath, portfolioData, withName } from '../../data/portfolio';
import { ArrowUpRight } from '../ui/icons';
import { Button } from '../ui/Button';
import { Heading } from '../ui/Heading';
import { ContactLabel } from './ContactLabel';
import { HomeScrollCue } from './HomeScrollCue';

export function Home() {
  const { profile } = portfolioData;
  return (
    <section id="home" className="portfolio-section relative flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] desktop:min-h-svh desktop:pb-6 desktop:pt-[74px]" aria-labelledby="home-title"><div className="section-inner mx-auto w-full px-4 min-[48rem]:max-w-[1200px] min-[48rem]:px-16">
      <div className="grid grid-cols-1 items-center justify-items-center gap-5 translate-y-0 min-[48rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] min-[48rem]:justify-items-stretch min-[48rem]:gap-[clamp(24px,3vw,64px)] min-[48rem]:translate-y-[-50px]">
        {profile.photo && <div className="flex aspect-square w-[min(210px,52.5svh,100%)] justify-self-center rounded-full border-8 border-[#1d3b32] p-2 shadow-[0_0_48px_rgb(77_170_135_/_0.22)] min-[48rem]:col-start-2 min-[48rem]:row-start-1 min-[48rem]:w-[min(99%,54.45svh)] min-[48rem]:border-[calc(clamp(8px,1vw,20px)*0.99)] min-[48rem]:p-[calc(clamp(8px,1vw,20px)*0.99)]">
          <img className="h-full w-full rounded-full border-4 border-accent object-cover object-[center_35%]" src={imagePath(profile.photo)} alt={withName(profile.accessibility.portrait, profile.name)} />
        </div>}
        <div className="@container flex w-full min-w-0 flex-col items-center gap-0 text-center min-[48rem]:col-start-1 min-[48rem]:row-start-1 min-[48rem]:w-auto min-[48rem]:items-start min-[48rem]:gap-[25.08px] min-[48rem]:text-left">
          {profile.title && <p className="m-0 text-[calc(var(--body-size)*1.045)] text-muted max-mobile:mb-3">{profile.title}</p>}
          <Heading as="h1" id="home-title" className="text-[58.52px] leading-[1.06] max-mobile:text-[length:var(--heading-size)]">
            <span className="block">{profile.home.greeting}</span>
            <span className="block text-accent"><span>{profile.home.namePrefix}</span> {profile.name}</span>
          </Heading>
          {profile.introduction && <p className="m-0 mt-4 text-base leading-[1.35] text-muted min-[48rem]:mt-0 min-[48rem]:text-[clamp(18.81px,1.672vw,25.08px)]">{profile.introduction}</p>}
          <nav className="mt-6 flex flex-nowrap items-center justify-center gap-2 min-[48rem]:mt-0 min-[48rem]:flex-wrap min-[48rem]:justify-start min-[48rem]:gap-[16.72px] @max-home-compact:grid @max-home-compact:grid-cols-2 @max-home-compact:[&>*:first-child]:col-span-full" aria-label={profile.home.navigationLabel}>
            <Button styleMode="tailwind" className="!min-h-[50.16px] !px-[25.08px] !text-[clamp(16.72px,1.254vw,18.81px)] max-mobile:!min-h-12 max-mobile:!px-4 max-mobile:!text-base" variant="filled" href="#projects">{profile.home.projectsAction} <ArrowUpRight className="icon" /></Button>
            <Button styleMode="tailwind" className="!min-h-[50.16px] !px-[25.08px] !text-[clamp(16.72px,1.254vw,18.81px)] max-mobile:!min-h-12 max-mobile:!px-4 max-mobile:!text-base" href="#about">{profile.home.aboutAction}</Button>
            <Button styleMode="tailwind" className="!min-h-[50.16px] !px-[25.08px] !text-[clamp(16.72px,1.254vw,18.81px)] max-mobile:!min-h-12 max-mobile:!px-4 max-mobile:!text-base" href="#contact"><ContactLabel phoneLabel={profile.home.contactAction} /></Button>
          </nav>
        </div>
      </div>
    </div><HomeScrollCue /></section>
  );
}
