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
