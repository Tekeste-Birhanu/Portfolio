import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

type HeadingProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>;

export function Heading<T extends ElementType = 'h2'>({ as, children, className = '', ...props }: HeadingProps<T>) {
  const Component = as ?? 'h2';
  return <Component {...props} className={`m-0 font-mono font-semibold leading-[1.08] tracking-[-0.055em] [overflow-wrap:anywhere] ${className}`}>{children}</Component>;
}

type CardProps = ComponentPropsWithoutRef<'article'>;

export function Card({ className = '', ...props }: CardProps) {
  return <article {...props} className={`min-w-0 rounded-[var(--radius)] border-t-[3px] border-accent bg-surface ${className}`} />;
}

type TagProps = ComponentPropsWithoutRef<'li'>;

export function Tag({ className = '', ...props }: TagProps) {
  return <li {...props} className={`rounded-full bg-chip px-3 py-1 text-base leading-[1.5] text-copy max-mobile:text-[13px] ${className}`} />;
}
