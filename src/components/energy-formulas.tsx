import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const formulas = [
  { label: "总消耗（kcal）", expression: "MET × 体重（kg）× 活动分钟 ÷ 60" },
  { label: "活动消耗（kcal）", expression: "max(MET − 1, 0) × 体重（kg）× 活动分钟 ÷ 60" },
];

export function EnergyFormulas() {
  return (
    <div className="space-y-2 leading-relaxed text-muted-foreground">
      <dl className="grid gap-2">
        {formulas.map(({ label, expression }) => (
          <div className="rounded-lg border border-border px-3 py-2" key={label}>
            <dt className="font-semibold text-foreground">{label}</dt>
            <dd className="mt-0.5 text-highlight">≈ {expression}</dd>
          </div>
        ))}
      </dl>
      <p>MET 取决于运动项目与实际强度。活动消耗扣除同一时段约 1 MET 的静息消耗，最低为 0。</p>
    </div>
  );
}

export function EnergyFormulaDialog({ className }: { className: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={className}>热量公式</button>
      </DialogTrigger>
      <DialogContent className="tablet:w-[min(100%-48px,580px)]">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2 tablet:px-6">
          <DialogTitle className="text-xl font-bold">热量计算公式</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="关闭热量公式"><X aria-hidden="true" /></Button>
          </DialogClose>
        </div>
        <div className="min-w-0 space-y-4 overflow-y-auto overscroll-contain p-4 text-sm tablet:p-6">
          <DialogDescription className="leading-relaxed text-muted-foreground">
            使用 19–59 岁成人的标准 MET。选择项目和强度后，输入体重及实际活动时长。
          </DialogDescription>
          <EnergyFormulas />
          <a className="inline-block text-xs font-medium text-highlight underline" href="https://pacompendium.com/adult-compendium/" rel="noreferrer">
            参考来源 · 2024 成人体力活动汇编
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
