import type { ComponentProps } from 'react';

type ButtonProps =
  | (ComponentProps<'a'> & { href: string; variant?: 'filled' | 'outlined'; styleMode?: 'tailwind' })
  | (ComponentProps<'button'> & { href?: never; variant?: 'filled' | 'outlined'; styleMode?: 'tailwind' });

export function Button({ variant = 'outlined', className = '', ...props }: ButtonProps) {
  const tailwindClasses = [
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-accent px-4 text-base leading-[1.2] whitespace-nowrap',
    'desktop:gap-3 desktop:px-6 desktop:text-[clamp(16px,1.2vw,18px)]',
    'transition-[transform,background-color] duration-200 desktop:hover:-translate-y-0.5 active:scale-[0.97] disabled:cursor-default disabled:opacity-50 motion-reduce:transform-none motion-reduce:transition-none',
    variant === 'filled' ? 'bg-accent font-semibold !text-on-accent hover:bg-[#65bd99]' : 'bg-transparent text-copy hover:bg-chip',
  ].join(' ');
  const classes = `${tailwindClasses} ${className}`.trim();
  if ('href' in props && props.href) return <a {...props as ComponentProps<'a'>} className={classes} />;
  return <button type="button" {...props as ComponentProps<'button'>} className={classes} />;
}
