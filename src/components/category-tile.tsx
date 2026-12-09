import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function CategoryTile({ href, title, cover, count, description, featured = false }: {
  href: string;
  title: string;
  cover: ReactNode;
  count?: string;
  description?: string;
  featured?: boolean;
}) {
  return (
    <a data-route href={href} className={cn(
      "group grid h-full min-w-0 overflow-hidden rounded-tile border border-border bg-surface transition-colors hover:border-highlight",
      featured ? "grid-rows-[auto_1fr]" : "grid-cols-[2.65rem_minmax(0,1fr)] tablet:grid-cols-[4rem_minmax(0,1fr)]",
    )}>
      <span className={cn("grid min-w-0 place-items-center bg-visual", featured ? "border-b border-border" : "border-r border-border")} aria-hidden="true">
        {cover}
      </span>
      <span className={cn("flex min-w-0 items-center justify-between gap-1.5", featured ? "px-3 py-3 tablet:px-4 tablet:py-3.5" : "p-2 tablet:p-3")}>
        <span className="grid min-w-0 gap-1">
          <strong className={cn("leading-snug group-hover:text-highlight", featured ? "text-base tablet:text-xl" : "text-[13px] tablet:text-sm")}>{title}</strong>
          {description && <small className="text-xs leading-snug text-muted-foreground">{description}</small>}
          {count && <small className="text-xs tabular-nums text-muted-foreground">{count}</small>}
        </span>
        <ArrowUpRight className="size-3.5 shrink-0 text-highlight tablet:size-4" aria-hidden="true" />
      </span>
    </a>
  );
}
