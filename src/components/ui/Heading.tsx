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
