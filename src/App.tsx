import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { imagePath, logoPath, portfolioData, withName } from './data/portfolio';
import { ArrowUpRight } from './icons';
import { ProjectCard } from './ProjectCard';
import { FeaturedProjects } from './FeaturedProjects';
import { Button } from './Button';
import { Card, Heading, Tag } from './ui';

type TurnstileApi = {
  render: (container: HTMLElement, options: {
    sitekey: string;
    size: 'normal' | 'flexible' | 'compact';
    callback: (token: string) => void;
    'expired-callback': () => void;
    'error-callback': () => void;
  }) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};

declare global {
  interface Window { turnstile?: TurnstileApi }
}

const sectionIds = ['home', 'projects', 'about', 'contact'] as const;
type SectionId = (typeof sectionIds)[number];
const navigationIds: SectionId[] = ['home', 'projects', 'about', 'contact'];

function ContactLabel({ phoneLabel }: { phoneLabel: string }) {
  return <><span className="hidden desktop:inline">Get in touch</span><span className="desktop:hidden">{phoneLabel}</span></>;
}

function PortfolioHeader({ active, allProjects = false }: { active: SectionId; allProjects?: boolean }) {
  const nav = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const element = nav.current;
    if (!element) return;
    const measure = () => {
      const link = element.querySelector<HTMLElement>('[aria-current]');
      if (link) setIndicator({ left: link.offsetLeft, width: link.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [active]);
  return (
    <header className="portfolio-header pointer-events-none fixed inset-x-0 top-0 z-20 flex h-[var(--header-height)] items-center justify-center px-[var(--gutter)] pt-5 max-mobile:px-4 max-mobile:pt-0">
      <nav ref={nav} className="pointer-events-auto relative z-10 flex items-center gap-1 rounded-full border border-white/8 bg-surface/75 p-[3px] shadow-[0_8px_24px_rgb(0_0_0_/_0.22)] backdrop-blur-[12px] max-mobile:grid max-mobile:w-full max-mobile:min-w-0 max-mobile:max-w-full max-mobile:grid-cols-4 max-mobile:gap-0" aria-label={portfolioData.profile.accessibility.mainNavigation}>
        <span className="pointer-events-none absolute left-0 top-[3px] z-0 h-12 rounded-full bg-chip transition-[transform,width] duration-250 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] max-mobile:h-11" aria-hidden="true" style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }} />
        {navigationIds.map((id) => (
          <a className="relative z-[1] inline-flex min-h-12 items-center justify-center rounded-full px-6 text-[clamp(16px,1.2vw,18px)] text-muted transition-colors duration-200 hover:text-copy aria-[current]:!text-accent max-mobile:min-h-11 max-mobile:w-full max-mobile:min-w-0 max-mobile:px-0 max-mobile:text-sm" key={id} href={(allProjects ? '/' : '') + '#' + id} aria-current={active === id ? 'location' : undefined}>
            {portfolioData.profile.navigation[id]}
          </a>
        ))}
      </nav>
    </header>
  );
}

function currentSection(): SectionId {
  const hash = window.location.hash.slice(1);
  return sectionIds.find((id) => id === hash) ?? 'home';
}

function HomeScrollCue() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <a className={`absolute bottom-3 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-0.5 px-3 py-1 text-sm leading-[1.3] text-muted transition-opacity duration-200 desktop:flex ${scrolled ? 'pointer-events-none opacity-0' : 'opacity-100'}`} href="#projects" data-scrolled={scrolled || undefined}
      tabIndex={scrolled ? -1 : undefined} aria-hidden={scrolled || undefined}>
      <span>Scroll</span>
      <svg className="h-5 w-5 animate-[home-arrow-bounce_2s_ease-in-out_infinite] text-accent motion-reduce:animate-none" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v15m-6-6 6 6 6-6" />
      </svg>
    </a>
  );
}

function HomePanel() {
  const { profile } = portfolioData;
  return (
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
  );
}

function AboutPanel() {
  const { about } = portfolioData;
  return (
    <>
      <Heading as="h2" id="about-title" className="text-[length:var(--heading-size)] desktop:text-[44px]">{about.title}</Heading>
      <div className="mt-6 grid grid-cols-1 items-stretch gap-4 min-[48rem]:grid-cols-3 min-[48rem]:gap-6">
        <Card className="p-4 text-muted desktop:p-6 [&_p]:text-[15px] max-mobile:[&_p]:text-base">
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
        <Card className="p-4 text-muted desktop:p-6 [&>div+div]:mt-4 [&_p]:m-0 [&_p+p]:mt-2 [&_h4]:text-[13px] [&_h4]:font-semibold [&_h4]:uppercase [&_h4]:tracking-wide [&_h4]:text-accent">
          <Heading as="h3" className="text-2xl font-bold leading-tight text-copy">{about.experience.title}</Heading>
          {about.experience.entries.map((entry, index) => <div className="mt-4" key={entry.role + index}>
            <h4 className="mt-2">{entry.group}</h4>
            <p className="text-[17px] font-semibold text-copy">{entry.role}</p>
            {(entry.organization || entry.location) && <p className="text-muted">{[entry.organization, entry.location].filter(Boolean).join(', ')}</p>}
            {entry.period && <p className="text-muted">{entry.period}</p>}
            {entry.description && <p className="mt-2">{entry.description}</p>}
          </div>)}
        </Card>
      </div>
    </>
  );
}

function AllProjectsPage() {
  const { projectContent, projects } = portfolioData;
  return (
    <main className="all-projects-page mx-auto grid w-full grid-cols-1 justify-items-stretch gap-4 px-4 py-6 min-[48rem]:max-w-[1200px] min-[48rem]:grid-cols-1 min-[48rem]:justify-items-start min-[48rem]:gap-[clamp(24px,3vw,56px)] min-[48rem]:px-16 min-[48rem]:py-[clamp(24px,4vw,72px)]">
      <div className="flex min-w-0 items-center gap-4">
        <Button href="/#projects" className="relative h-11 w-11 !min-h-11 !border-0 !bg-transparent !p-0 before:absolute before:inset-1 before:rounded-full before:border before:border-accent/50 before:content-['']" aria-label="Back to projects">
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>
        </Button>
        <Heading as="h1" className="min-w-0 text-[length:var(--heading-size)]">{projectContent.allTitle}</Heading>
      </div>
      <div className="grid w-full grid-cols-1 gap-4 min-[48rem]:grid-cols-2 min-[64.0625rem]:grid-cols-3 min-[48rem]:gap-6">
        {projects.map((project) => <ProjectCard key={project.name} project={project} />)}
      </div>
      <SiteFooter />
    </main>
  );
}

function SiteFooter() {
  return <footer className="my-4 w-full text-center text-[13px] leading-[1.4] text-muted max-mobile:text-base">© {new Date().getFullYear()} Tekeste Birhanu</footer>;
}

function ContactPanel() {
  const { contact } = portfolioData;
  const { form: copy } = contact;
  const [status, setStatus] = useState<{ kind: 'idle' | 'sending' | 'sent' | 'error'; message: string }>({ kind: 'idle', message: '' });
  const [token, setToken] = useState('');
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey) return;
    const render = () => {
      if (!window.turnstile || !widgetRef.current || widgetId.current) return;
      widgetId.current = window.turnstile.render(widgetRef.current, {
        sitekey: siteKey,
        size: 'flexible',
        callback: (value) => { setToken(value); setStatus({ kind: 'idle', message: '' }); },
        'expired-callback': () => setToken(''),
        'error-callback': () => { setToken(''); setStatus({ kind: 'error', message: copy.spamError }); },
      });
    };
    const onError = () => setStatus({ kind: 'error', message: copy.spamError });
    let script = document.querySelector<HTMLScriptElement>('script[data-turnstile-script]');
    if (!window.turnstile && !script) {
      script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.turnstileScript = 'true';
      document.head.append(script);
    }
    script?.addEventListener('load', render);
    script?.addEventListener('error', onError);
    render();
    return () => {
      script?.removeEventListener('load', render);
      script?.removeEventListener('error', onError);
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey, copy.spamError]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const reachability = String(data.get('reachability') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!reachability || reachability.length > 200) {
      setStatus({ kind: 'error', message: copy.invalidReachability });
      return;
    }
    if (!token) {
      setStatus({ kind: 'error', message: siteKey ? copy.completeSpam : copy.spamUnconfigured });
      return;
    }
    setStatus({ kind: 'sending', message: copy.sending });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reachability, message, turnstileToken: token }),
      });
      if (!response.ok) throw new Error('Contact request failed');
      setStatus({ kind: 'sent', message: copy.sent });
      form.reset();
    } catch {
      setStatus({ kind: 'error', message: copy.error });
    } finally {
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
      setToken('');
    }
  };

  return (
      <div className="grid grid-cols-1 grid-rows-none items-stretch gap-6 min-[48rem]:grid-cols-2 min-[48rem]:grid-rows-[max-content_minmax(0,1fr)] min-[48rem]:items-start min-[48rem]:gap-x-12 min-[48rem]:gap-y-6">
        <div className="contents min-[48rem]:col-start-1 min-[48rem]:row-span-2 min-[48rem]:self-stretch min-[48rem]:flex min-[48rem]:flex-col min-[48rem]:justify-center min-[48rem]:gap-6">
        <h2 id="contact-title" className="m-0 self-start font-mono text-[length:var(--heading-size)] font-semibold leading-[1.08] tracking-[-0.055em] desktop:text-[44px]"><ContactLabel phoneLabel={contact.title} /></h2>
        <aside className="row-start-3 flex flex-wrap justify-center gap-3 min-[48rem]:row-start-2 min-[48rem]:grid min-[48rem]:grid-cols-5 min-[48rem]:justify-start min-[48rem]:gap-3 desktop:gap-4">
          {contact.methods.map((method) => <Button styleMode="tailwind" key={method.name} href={method.href} aria-label={method.name} title={method.name} target={method.external ? '_blank' : undefined} rel={method.external ? 'noreferrer' : undefined} className="aspect-square h-12 w-12 flex-none flex-col items-center justify-center gap-1.5 rounded-xl border border-chip bg-surface p-0 text-[0px] hover:translate-y-0 hover:border-chip min-[48rem]:h-auto min-[48rem]:w-full min-[48rem]:flex min-[48rem]:gap-1.5 min-[48rem]:rounded-[18px] min-[48rem]:border-transparent min-[48rem]:px-4 desktop:px-6 min-[48rem]:text-[clamp(10px,1.15vw,16px)] desktop:hover:-translate-y-[3px] min-[48rem]:hover:border-accent desktop:focus-visible:-translate-y-[3px] desktop:focus-visible:border-accent">
            {method.icon && <span aria-hidden="true" className="h-5 w-5 flex-none min-[48rem]:h-6 min-[48rem]:w-6" style={{ backgroundColor: method.color, mask: 'url("' + logoPath(method.icon) + '") center / contain no-repeat', WebkitMask: 'url("' + logoPath(method.icon) + '") center / contain no-repeat' }} />}
            <span>{method.name}</span>
          </Button>)}
        </aside>
        </div>
        <form onSubmit={submit} className="row-start-2 flex min-w-0 flex-col gap-3 rounded-[var(--radius)] bg-surface p-3 max-mobile:w-full min-[48rem]:col-start-2 min-[48rem]:row-span-2 min-[48rem]:row-start-auto min-[48rem]:p-6 [&>p]:m-0">
          <label htmlFor="contact-reachability">{copy.reachabilityLabel}</label>
          <input className="min-h-12 w-full min-w-0 rounded-2xl border border-chip bg-background px-4 py-3 text-copy placeholder:text-muted" id="contact-reachability" name="reachability" placeholder={copy.reachabilityPlaceholder} required maxLength={200} />
          <label htmlFor="contact-message">{copy.messageLabel}</label>
          <textarea className="min-h-[120px] w-full min-w-0 resize-none rounded-2xl border border-chip bg-background px-4 py-3 text-copy" id="contact-message" name="message" required rows={4} maxLength={2000} />
          {siteKey && <div className="flex w-full min-w-0 justify-center overflow-visible" role="group" aria-label={copy.spamLabel}>
            <div ref={widgetRef} className="turnstile-widget max-mobile:w-full max-mobile:min-w-0" />
          </div>}
          <Button styleMode="tailwind" variant="filled" className="mt-2" type="submit" disabled={status.kind === 'sending'}>
            {status.kind === 'sending' ? copy.sendingButton : copy.send}
          </Button>
          {status.kind !== 'idle' && <p className={status.kind === 'error' ? 'text-[#f0a8a8]' : 'text-muted'} role={status.kind === 'error' ? 'alert' : 'status'}>{status.message}</p>}
        </form>
      </div>
  );
}

function App() {
  const [active, setActive] = useState<SectionId>(currentSection);
  const navigationTarget = useRef<SectionId | null>(null);
  useLayoutEffect(() => {
    if (window.location.pathname === '/projects') return;
    const desktop = () => window.matchMedia('(min-width: 769px)').matches;
    let settleTimer: number | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let viewportHeight = window.innerHeight;
    const phone = () => window.matchMedia('(max-width: 767px)').matches;
    const updateFromScroll = () => {
      let visible: SectionId = 'home';
      const header = document.querySelector('.portfolio-header')?.getBoundingClientRect().height ?? 0;
      const activationLine = desktop() ? header + (window.innerHeight - header) / 2 : header + (window.innerHeight - header) * 0.3;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= activationLine) visible = id;
      }
      if (phone() && atBottom) visible = 'contact';
      setActive(visible);
      if (window.location.hash !== `#${visible}`) window.history.replaceState(null, '', `#${visible}`);
    };
    const finishNavigation = () => {
      window.clearTimeout(settleTimer);
      if (!navigationTarget.current) return;
      const target = document.getElementById(navigationTarget.current);
      const targetTop = phone() || desktop() ? 0 : (document.querySelector('.portfolio-header')?.getBoundingClientRect().height ?? 0);
      if (target && Math.abs(target.getBoundingClientRect().top - targetTop) > 2) {
        scheduleFinish();
        return;
      }
      navigationTarget.current = null;
      updateFromScroll();
    };
    const scheduleFinish = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(finishNavigation, 180);
    };
    const onScroll = () => {
      if (navigationTarget.current) { scheduleFinish(); return; }
      updateFromScroll();
    };
    const startNavigation = (id: SectionId) => {
      navigationTarget.current = id;
      setActive(id);
      scheduleFinish();
    };
    const scrollToSection = (id: SectionId, smooth: boolean) => {
      const section = document.getElementById(id);
      if (!section) return;
      const header = document.querySelector('.portfolio-header')?.getBoundingClientRect().height ?? 0;
      const phoneDevice = phone();
      const top = section.getBoundingClientRect().top + window.scrollY - (phoneDevice ? 0 : desktop() || id === 'home' ? header : 0);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'instant' });
    };
    const landOnHash = () => {
      const id = currentSection();
      startNavigation(id);
      scrollToSection(id, true);
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = sectionIds.find((section) => link?.getAttribute('href') === `#${section}`);
      if (!id) return;
      event.preventDefault();
      startNavigation(id);
      if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
      scrollToSection(id, true);
    };
    scrollToSection(currentSection(), false);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', landOnHash);
    const onUserIntent = () => { if (navigationTarget.current) { navigationTarget.current = null; updateFromScroll(); } };
    const onViewportResize = () => {
      const nextHeight = window.innerHeight;
      if (nextHeight === viewportHeight) return;
      viewportHeight = nextHeight;
      if (navigationTarget.current) scrollToSection(navigationTarget.current, false);
      updateFromScroll();
    };
    resizeObserver = new ResizeObserver(updateFromScroll);
    document.querySelectorAll('.portfolio-section').forEach(section => resizeObserver?.observe(section));
    window.visualViewport?.addEventListener('resize', onViewportResize);
    window.addEventListener('resize', onViewportResize);
    window.addEventListener('wheel', onUserIntent, { passive: true });
    window.addEventListener('touchstart', onUserIntent, { passive: true });
    document.addEventListener('click', onClick);
    updateFromScroll();
    return () => {
      window.clearTimeout(settleTimer);
      resizeObserver?.disconnect();
      window.visualViewport?.removeEventListener('resize', onViewportResize);
      window.removeEventListener('resize', onViewportResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', landOnHash);
      window.removeEventListener('wheel', onUserIntent);
      window.removeEventListener('touchstart', onUserIntent);
      document.removeEventListener('click', onClick);
    };
  }, []);
  useEffect(() => {
    if (window.location.pathname === '/projects') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer: IntersectionObserver | undefined;
    const observeSections = () => {
      observer?.disconnect();
      if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('section-visited');
          if (!navigationTarget.current) entry.target.classList.add('animate-[section-enter_240ms_cubic-bezier(0.23,1,0.32,1)]', 'motion-reduce:animate-none');
          observer?.unobserve(entry.target);
        }
      }, { rootMargin: '-56px 0px 0px 0px' });
      document.querySelectorAll('main > section > .section-inner:not(.section-visited)').forEach((section) => observer?.observe(section));
    };
    observeSections();
    reducedMotion.addEventListener('change', observeSections);
    return () => {
      observer?.disconnect();
      reducedMotion.removeEventListener('change', observeSections);
    };
  }, []);

  if (window.location.pathname === '/projects') return <div className="pt-[var(--header-height)]"><PortfolioHeader active="projects" allProjects /><AllProjectsPage /></div>;
  return (
    <div className="pt-[var(--header-height)] max-mobile:pt-0 desktop:pt-0">
      <PortfolioHeader active={active} />
      <main className="w-full">
      <section id="home" className="portfolio-section relative flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] desktop:min-h-svh desktop:pb-6 desktop:pt-[74px]" aria-labelledby="home-title"><div className="section-inner mx-auto w-full px-4 min-[48rem]:max-w-[1200px] min-[48rem]:px-16"><HomePanel /></div><HomeScrollCue /></section>
        <section id="projects" className="portfolio-section flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 px-4 min-[48rem]:px-0 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] max-mobile:min-w-0 max-mobile:max-w-full desktop:min-h-svh desktop:pb-6 desktop:pt-[74px]" aria-labelledby="projects-title"><div className="section-inner mx-auto grid w-full min-[48rem]:max-w-[1200px] gap-[clamp(16px,2.5vh,40px)] px-0 min-[48rem]:px-16 max-mobile:min-w-0 max-mobile:max-w-full"><FeaturedProjects /></div></section>
        <section id="about" className="portfolio-section flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 min-[48rem]:py-3 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] desktop:min-h-svh desktop:pb-6 desktop:pt-[74px]" aria-labelledby="about-title"><div className="section-inner mx-auto w-full px-4 min-[48rem]:max-w-[1200px] min-[48rem]:px-16"><AboutPanel /></div></section>
      <section id="contact" aria-labelledby="contact-title" className="portfolio-section flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] desktop:min-h-svh desktop:pb-6 desktop:pt-[128px]"><div className="section-inner mx-auto flex min-h-[calc(100svh-var(--header-height)-48px)] w-full flex-col justify-between px-4 min-[48rem]:max-w-[1200px] min-[48rem]:px-16 max-mobile:min-h-0 desktop:min-h-0 desktop:gap-y-12"><ContactPanel /><SiteFooter /></div></section>
      </main>
    </div>
  );
}

export default App;
