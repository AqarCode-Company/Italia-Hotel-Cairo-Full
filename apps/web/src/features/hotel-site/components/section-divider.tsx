import { cn } from "@/lib/utils";

export function SectionDivider({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("-mb-[1px] block h-8 w-full fill-current md:h-14", className)}
    >
      <path d="M0,60 L1440,60 L1440,30 L920,30 C880,30 870,0 830,0 L610,0 C570,0 560,30 520,30 L0,30 Z" />
    </svg>
  );
}
