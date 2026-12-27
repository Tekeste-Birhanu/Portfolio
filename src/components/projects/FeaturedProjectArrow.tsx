export function FeaturedProjectArrow({ direction }: { direction: 'previous' | 'next' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon" fill="none">
    <path d={direction === 'previous' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
