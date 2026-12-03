import { expect, test } from "@playwright/test";
import type { ExerciseListEntry } from "../../src/lib/catalog";
import { planGoals, planLevels, planSplits } from "../../src/lib/training-plan-selection";
import { buildWeek } from "../../src/lib/training-plans";

test("switches weekly splits and goals and opens the selected day's exercise", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("link", { name: "训练计划" }).click();
  await expect(page).toHaveURL(/\/plans\/$/);
  await expect(page.getByRole("heading", { name: "训练计划", exact: true })).toBeFocused();
  const goal = page.getByRole("combobox", { name: "训练目标" });
  const level = page.getByRole("combobox", { name: "训练水平" });
  const split = page.getByRole("combobox", { name: "训练分化" });
  const week = page.getByRole("region", { name: "一周课表" });
  const days = week.getByRole("group", { name: "选择训练日" });
  const muscles = week.getByRole("list", { name: "当日主要肌群" });
  await expect(level).toHaveValue("beginner");
  await expect(split).toHaveValue("full");
  await expect(days.getByRole("button")).toHaveCount(7);
  for (const [choice, count] of [["three", 3], ["four", 4], ["five", 5], ["six", 6]] as const) {
    await split.selectOption(choice);
    await expect(week).toContainText(`${count} 天力量训练`);
  }
  await expect(week.getByRole("button", { name: "周日 休息与恢复" })).toBeVisible();
  await expect(week.getByRole("button", { name: "周四 推 · 肩胸三头" })).toBeVisible();
  await expect(muscles.getByRole("listitem")).toHaveText(["胸大肌", "肩部肌群", "三角肌中束", "肱三头肌"]);
  await expect(week.getByRole("link", { name: /哑铃平板卧推/ }).getByText("主练 胸大肌")).toBeVisible();

  await level.selectOption("intermediate");
  await expect(split).toHaveValue("six");
  await goal.selectOption("fat-loss");
  await expect(week).toContainText("2 次有氧");
  await expect(week.getByText(/力量训练后做 25 分钟有氧/)).toBeVisible();
  await split.selectOption("full");
  await days.getByRole("button", { name: "周二 中等强度有氧" }).click();
  await expect(week.getByText(/今天做 25 分钟有氧/)).toBeVisible();
  await expect(muscles).toHaveCount(0);
  await page.reload();
  await expect(goal).toHaveValue("fat-loss");
  await expect(days.getByRole("button", { name: "周二 中等强度有氧" })).toHaveAttribute("aria-pressed", "true");

  await goal.selectOption("home");
  await level.selectOption("beginner");
  await days.getByRole("button", { name: "周三 全身 B" }).click();
  const exercises = week.getByRole("list", { name: "当天动作" }).getByRole("link");
  const exercise = exercises.filter({ hasText: "哑铃直腿硬拉" });
  await expect(exercise).toContainText("2 组 × 10–15 次");
  await expect(exercise.getByText("主练 腘绳肌")).toBeVisible();
  await expect(muscles.getByRole("listitem")).toHaveText(["腘绳肌", "肩部肌群", "胸大肌", "股四头肌", "腹肌"]);
  await exercise.focus();
  await exercise.press("Enter");
  const detail = page.getByRole("dialog", { name: "哑铃直腿硬拉" });
  await expect(detail).toBeVisible();
  await expect(page).toHaveURL(/\/plans\/\?goal=home&level=beginner&split=full&day=3&exercise=fedb-stiff-legged-dumbbell-deadlift$/);
  await page.keyboard.press("Escape");
  await expect(detail).toHaveCount(0);
  await expect(exercise).toBeFocused();
  await expect(days.getByRole("button", { name: "周三 全身 B" })).toHaveAttribute("aria-pressed", "true");

  const roadmap = page.getByRole("region", { name: "从入门到高手" });
  await expect(roadmap.getByRole("listitem")).toHaveCount(3);
  await expect(roadmap.getByText(/再加到 42\.5 kg/)).toBeVisible();
  const exerciseIds = () => exercises.evaluateAll((links) => links.map((link) => link.getAttribute("data-id")));
  const originalExercises = await exerciseIds();
  await roadmap.getByRole("link", { name: "查看进阶方案" }).click();
  await expect(level).toHaveValue("intermediate");
  await expect(split).toHaveValue("full");
  await expect(exercise).toContainText("3 组 × 10–15 次");
  await expect.poll(exerciseIds).toEqual(originalExercises);
  await roadmap.getByRole("link", { name: "查看高手方案" }).click();
  await expect(level).toHaveValue("expert");
  await expect(split).toHaveValue("full");
  await expect(goal).toHaveValue("home");
  await expect(days.getByRole("button", { name: "周三 全身 B" })).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/exerciseLevel=beginner$/);
  await page.reload();
  await expect.poll(exerciseIds).toEqual(originalExercises);
  await page.getByRole("link", { name: "使用当前水平的动作" }).click();
  await expect(exercises.filter({ hasText: "哑铃保加利亚分腿蹲" })).toBeVisible();
});

test("every plan uses catalog exercises and leaves time for recovery", async ({ request }) => {
  const response = await request.get("./manifest-lite.json");
  expect(response.ok()).toBe(true);
  const { exercises }: { exercises: ExerciseListEntry[] } = await response.json();
  const catalog = new Map(exercises.map((entry) => [entry.id, entry]));
  for (const { id: goal } of planGoals) {
    for (const { id: level } of planLevels) {
      for (const { id: split } of planSplits) {
        const week = buildWeek({ goal, level, split });
        expect(week).toHaveLength(7);
        expect(week[6].kind).toBe("rest");
        for (const day of week) {
          if (day.kind !== "strength") continue;
          expect(new Set(day.exercises.map(({ id }) => id)).size).toBe(day.exercises.length);
          for (const { id, sets, restSeconds } of day.exercises) {
            expect(catalog.has(id), id).toBe(true);
            expect(sets).toBeGreaterThanOrEqual(2);
            expect(restSeconds).toBeGreaterThan(0);
            if (goal === "home") expect(catalog.get(id)?.equipment, id).not.toMatch(/杠铃|固定器械|绳索|高位下拉机/);
          }
        }
      }
    }
  }
});

test("fits every exercise thumbnail in an equally sized square", async ({ page }) => {
  await page.goto("./plans/?goal=fat-loss&level=beginner&split=six");
  const images = page.getByRole("list", { name: "当天动作" }).locator("img");
  await expect(images).toHaveCount(4);
  await images.last().scrollIntoViewIfNeeded();
  await expect.poll(() => images.evaluateAll((items) =>
    items.every((item) => (item as HTMLImageElement).naturalWidth > 0),
  )).toBe(true);

  const thumbnails = await images.evaluateAll((items) => items.map((image) => {
    const bounds = image.getBoundingClientRect();
    const frame = image.parentElement!.getBoundingClientRect();
    return {
      width: frame.width,
      height: frame.height,
      fits: bounds.top >= frame.top && bounds.right <= frame.right &&
        bounds.bottom <= frame.bottom && bounds.left >= frame.left,
    };
  }));
  const size = thumbnails[0].width;
  expect(size).toBeGreaterThan(0);
  for (const thumbnail of thumbnails) {
    expect(thumbnail).toEqual({ width: size, height: size, fits: true });
  }
});

test("loads the planner on a narrow screen and recovers from a failed exercise index", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.route("**/manifest-lite.json", (route) => route.abort());
  await page.goto("./plans/?goal=unknown&level=expert&day=9");
  await expect(page.getByRole("combobox", { name: "训练目标" })).toHaveValue("muscle");
  await expect(page.getByRole("combobox", { name: "训练分化" })).toHaveValue("five");
  await expect(page.getByText("动作图鉴暂时无法加载。")).toBeVisible();
  await page.unroute("**/manifest-lite.json");
  await page.getByRole("button", { name: "重新加载动作" }).click();
  const list = page.getByRole("list", { name: "当天动作" });
  await expect(list.getByRole("link")).toHaveCount(5);
  const root = page.locator("html");
  await expect(root).toHaveCSS("color-scheme", "dark");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "切换到浅色模式" }).click();
  await expect(root).toHaveCSS("color-scheme", "light");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
