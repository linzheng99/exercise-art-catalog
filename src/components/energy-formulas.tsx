import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { powerReferences, treadmillFormula, treadmillGaits, treadmillMaxGrade, treadmillRestingOxygen, treadmillSource } from "@/lib/cardio-energy";
import { betweenSetRestMet, heavyResistanceLoadRatio } from "@/lib/energy";

const formulas = [
  { label: "总消耗（kcal）", expression: "MET × 体重（kg）× 活动分钟 ÷ 60" },
  { label: "静息消耗（kcal）", expression: "体重（kg）× 同一时段的分钟数 ÷ 60" },
  { label: "活动消耗（kcal）", expression: "max(MET − 1, 0) × 体重（kg）× 活动分钟 ÷ 60" },
];

function EnergyFormulas() {
  return (
    <div className="space-y-2 leading-relaxed text-muted-foreground">
      <h3 className="font-semibold text-foreground">按实际动作时长</h3>
      <dl className="grid gap-2">
        {formulas.map(({ label, expression }) => (
          <div className="rounded-lg border border-border px-3 py-2" key={label}>
            <dt className="font-semibold text-foreground">{label}</dt>
            <dd className="mt-0.5 text-highlight">≈ {expression}</dd>
          </div>
        ))}
      </dl>
      <p>本网站用标准 1 MET 估算静息消耗，约为每公斤体重每小时 1 kcal。体重 70 kg 时，同一段 30 分钟的静息消耗约为 35 kcal。</p>
      <p>活动消耗 = max(总消耗 − 同时段的静息消耗, 0)。MET 表示单位时间内的消耗约是安静休息时的几倍，按所选项目和强度取参考值。</p>
      <details className="rounded-lg border border-border px-3 py-2">
        <summary className="cursor-pointer font-medium text-foreground">个人静息消耗参考</summary>
        <p className="mt-2">Mifflin–St Jeor 公式使用体重（kg）、身高（cm）、年龄（岁）和性别估算成人的每日静息消耗。</p>
        <p className="mt-1 text-highlight">每日静息消耗（kcal）≈ 10 × 体重 + 6.25 × 身高 − 5 × 年龄 + 性别常数</p>
        <p className="mt-1">男性常数为 +5，女性为 −161。将每日静息消耗乘以时段分钟数再除以 1440，即可换算到该时段。</p>
        <a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" rel="noreferrer" className="text-xs text-highlight underline">Mifflin 等，1990</a>
      </details>
      <h3 className="pt-2 font-semibold text-foreground">跑步机按速度和坡度估算</h3>
      <ul className="list-disc space-y-1 ps-5">
        <li className="text-highlight">走路：{treadmillFormula("walk")}</li>
        <li className="text-highlight">跑步：{treadmillFormula("run")}</li>
        <li>S = 速度（km/h）× 1000 ÷ 60。G = 坡度（%）÷ 100，例如 6% 用 0.06。</li>
        <li>VO₂ 单位为 mL/kg/min。MET = VO₂ ÷ {treadmillRestingOxygen}，代入上方热量公式。每段单独计算，最后相加并取整。</li>
      </ul>
      <p>本站支持走路 {treadmillGaits.walk.minSpeed}–{treadmillGaits.walk.maxSpeed} km/h、跑步 {treadmillGaits.run.minSpeed}–{treadmillGaits.run.maxSpeed} km/h 和坡度 0–{treadmillMaxGrade}%。适用于不借力握扶手、速度和坡度较稳定的阶段。</p>
      <a href={treadmillSource} rel="noreferrer" className="text-xs text-highlight underline">ACSM 公式与跑步机步行研究</a>
      <h3 className="pt-2 font-semibold text-foreground">固定式单车和划船机按功率估算</h3>
      <p>平均功率按整数 W 匹配器械的参考档，将该档的 MET 代入上方公式。固定式单车从 25 W 开始。资料档位有空缺时，取最近一档，等距时取较低一档。</p>
      {Object.values(powerReferences).map(({ name, source, bands }) => (
        <details className="rounded-lg border border-border px-3 py-2" key={name}>
          <summary className="cursor-pointer font-medium text-foreground">{name}功率对照表</summary>
          <table className="mt-2 w-full text-start text-xs [&_td]:py-1 [&_th]:text-start">
            <thead><tr><th scope="col">功率（W）</th><th scope="col">MET</th><th scope="col">条目编号</th></tr></thead>
            <tbody>{bands.map(({ code, label, met }) => <tr key={code}><td>{label}</td><td>{met}</td><td>{code}</td></tr>)}</tbody>
          </table>
          <a href={source} rel="noreferrer" className="text-xs text-highlight underline">2024 成人体力活动汇编</a>
        </details>
      ))}
      <h3 className="pt-2 font-semibold text-foreground">力量训练按组估算</h3>
      <ul className="list-disc space-y-1 ps-5">
        <li>动作分钟 = 组数 × 每组次数 × 每次动作秒数 ÷ 60。计时动作使用每组动作秒数。</li>
        <li>休息分钟 = (组数 − 1) × 组间休息秒数 ÷ 60。</li>
        <li className="text-highlight">总消耗 ≈ 体重（kg）× (动作 MET × 动作分钟 + {betweenSetRestMet} × 休息分钟) ÷ 60。</li>
        <li>静息消耗 ≈ 体重（kg）× (动作分钟 + 休息分钟) ÷ 60。</li>
      </ul>
      <p>活动消耗从总消耗扣除动作与休息时段的静息消耗。组间休息以安静站立近似。通用 MET 可能低估短组的无氧消耗，最后一组结束后的恢复也独立于这段计时。</p>
      <h3 className="pt-2 font-semibold text-foreground">按相对负重选择强度</h3>
      <p>相对负重 = 本次负重 ÷ 同动作单次最大重量。有两档抗阻 MET 的动作，达到 {heavyResistanceLoadRatio * 100}% 时用高强度档，其余使用常规档。缺少相对负重时显示两档的估算范围。</p>
      <p>这个分档是站点估算规则。每组实际用力程度也会影响消耗，可手动选择强度。</p>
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
            根据项目填写体重、时长及相应的运动数据，页面会自动估算。MET 参考值适用于 19–59 岁成人。
          </DialogDescription>
          <EnergyFormulas />
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-highlight underline">
            <a href="https://pacompendium.com/adult-compendium/" rel="noreferrer">2024 成人体力活动汇编</a>
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/" rel="noreferrer">ACSM 抗阻训练立场声明</a>
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11393209/" rel="noreferrer">抗阻训练能耗研究综述</a>
            <a href="https://pubmed.ncbi.nlm.nih.gov/20703175/" rel="noreferrer">单组史密斯机卧推研究</a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
