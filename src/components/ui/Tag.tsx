import type { ComponentPropsWithoutRef } from "react";

type TagProps = ComponentPropsWithoutRef<"li">;

export function Tag({ className = "", ...props }: TagProps) {
  return (
    <li
      {...props}
      className={`rounded-full bg-chip px-3 py-1 text-base leading-[1.5] text-copy max-mobile:text-[13px] ${className}`}
    />
  );
}
