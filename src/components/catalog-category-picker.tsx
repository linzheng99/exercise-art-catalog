import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Collapsible } from "radix-ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { trainingTypes } from "@/lib/catalog";
import { muscleGroups } from "@/lib/muscle-groups";
import { catalogURL } from "@/lib/site-navigation";
import type { CatalogBrowse } from "@/lib/site-navigation";
import { cn } from "@/lib/utils";

const categories = [
  { name: "全部动作", muscle: "", trainingType: "" as const },
  ...trainingTypes.map(({ id, name }) => ({
    name, muscle: "", trainingType: id,
  })),
  ...muscleGroups.map(({ id, name }) => ({
    name, muscle: id, trainingType: "" as const,
  })),
];

export function CatalogCategoryPicker({ browse }: { browse: CatalogBrowse }) {
  const [open, setOpen] = useState(false);
  const current = categories.find(({ muscle, trainingType }) => browse.muscle === muscle && browse.trainingType === trainingType)
    ?? categories.find(({ trainingType }) => browse.trainingType && trainingType === browse.trainingType)
    ?? categories.find(({ muscle }) => muscle === browse.muscle)
    ?? categories[0];

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="mb-3 rounded-tile border border-border bg-surface px-2.5 py-2 tablet:px-3.5 tablet:py-3">
      <Collapsible.Trigger asChild>
        <Button id="catalog-category-toggle" variant="ghost" type="button"
          className="group h-auto min-h-9 w-full justify-between gap-2 px-1.5 text-left tablet:hidden">
          <span className="font-bold">切换分类</span>
          <span className="ml-auto text-muted-foreground">{current.name}</span>
          <ChevronDown className="transition-transform group-aria-expanded:rotate-180" aria-hidden="true" />
        </Button>
      </Collapsible.Trigger>
      <Collapsible.Content forceMount className="max-tablet:data-[state=closed]:hidden">
        <nav aria-label="动作分类" className="flex flex-wrap items-center gap-1.5 max-tablet:mt-1.5 max-tablet:border-t max-tablet:border-border max-tablet:pt-2">
          <span className="mr-1 hidden text-sm font-bold text-muted-foreground tablet:inline">分类</span>
          {categories.map((category) => (
            <a key={category.name} data-route data-focus="catalog-category-toggle" href={catalogURL(category).href}
              aria-current={category === current ? "page" : undefined}
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }),
                "min-h-8 px-2.5 text-[13px] text-muted-foreground aria-[current=page]:border-selection-border aria-[current=page]:bg-selection aria-[current=page]:font-bold aria-[current=page]:text-selection-foreground")}
              onClick={(event) => {
                if (event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) setOpen(false);
              }}>
              {category.name}
            </a>
          ))}
        </nav>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
