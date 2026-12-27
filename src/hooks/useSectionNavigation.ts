import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SectionId } from '../components/layout/SiteHeader';

const sectionIds: SectionId[] = ['home', 'projects', 'about', 'contact'];

function currentSection(): SectionId {
  const hash = window.location.hash.slice(1);
  return sectionIds.find((id) => id === hash) ?? 'home';
}

export function useSectionNavigation() {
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

  return active;
}
