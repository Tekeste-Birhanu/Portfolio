import type { ComponentPropsWithoutRef } from "react";

type CardProps = ComponentPropsWithoutRef<"article">;

export function Card({ className = "", ...props }: CardProps) {
  return (
    <article
      {...props}
      className={`min-w-0 rounded-[var(--radius)] border-t-[3px] border-accent bg-surface ${className}`}
    />
  );
}
