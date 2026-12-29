import { useEffect, useState } from 'react';

export function HomeScrollCue() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <a className={`absolute bottom-3 left-1/2 flex min-h-11 -translate-x-1/2 flex-col items-center gap-0.5 px-3 py-1 text-sm leading-[1.3] text-muted transition-opacity duration-200 max-mobile:bottom-4 max-mobile:py-2 ${scrolled ? 'pointer-events-none opacity-0' : 'opacity-100'}`} href="#projects" data-scrolled={scrolled || undefined}
      tabIndex={scrolled ? -1 : undefined} aria-hidden={scrolled || undefined}>
      <span>Scroll</span>
      <svg className="h-5 w-5 animate-[home-arrow-bounce_2s_ease-in-out_infinite] text-accent motion-reduce:animate-none" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v15m-6-6 6 6 6-6" />
      </svg>
    </a>
  );
}
