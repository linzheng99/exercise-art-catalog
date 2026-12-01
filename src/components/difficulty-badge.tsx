import { difficultyLabels } from "@/lib/catalog";
import type { ExerciseDifficulty } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const tones: Record<ExerciseDifficulty, string> = {
  beginner: "bg-[#e0eee4] text-[#245443] dark:bg-[#24392d] dark:text-[#b2debf]",
  intermediate: "bg-[#f8e8cb] text-[#80440a] dark:bg-[#47341f] dark:text-[#f5d39b]",
  expert: "bg-[#f8dfd8] text-[#913c35] dark:bg-[#4c2c2b] dark:text-[#ffb7ab]",
};

export function DifficultyBadge({ level }: { level?: ExerciseDifficulty }) {
  return (
    <span data-level={level} className={cn(
      "inline-flex min-h-[22px] w-fit items-center rounded-[5px] px-[7px] py-0.5 text-[12px] font-[750] whitespace-nowrap",
      level ? tones[level] : "bg-muted text-muted-foreground",
    )}>{level ? difficultyLabels[level] : "未标注"}</span>
  );
}
