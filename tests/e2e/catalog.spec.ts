import { expect, test } from "@playwright/test";
import type { Exercise, ExerciseListEntry } from "../../src/lib/catalog";

test("the published subpath supports catalog search, filters and pagination", async ({ page, request }) => {
  const response = await request.get("./manifest.json");
  expect(response.ok()).toBe(true);
  const { exercises }: { exercises: Exercise[] } = await response.json();

  await page.goto("./");
  const home = page.getByRole("main");
  const footer = page.getByRole("contentinfo");
  await expect(page.getByAltText("复古运动海报风格的壶铃训练插画")).toHaveJSProperty("complete", true);
  await expect(home.getByText("从今天的第一个动作开始，一点一点变强。", { exact: true })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: /GitHub|项目仓库/ })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "主导航" }).getByRole("link", { name: "首页", exact: true })).toHaveCount(0);
  await expect(home.getByRole("img")).toHaveCount(1);
  await expect(home.locator('a[href*="exercise="], a[href*="muscle="]')).toHaveCount(0);
  await expect(home.getByRole("button", { name: "数据接入" })).toHaveCount(0);
  await expect(footer.getByRole("link", { name: "GitHub 仓库" })).toBeVisible();
  const entrances = home.getByRole("navigation", { name: "首页入口" });
  await entrances.getByRole("link", { name: "按分类浏览" }).click();
  await expect(page).toHaveURL(/muscles\/$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "训练分类" })).toBeVisible();
  await expect(page).toHaveTitle("训练分类 · Exercise Art Catalog");
  await expect(page.getByRole("list", { name: "训练肌群" })).toBeVisible();
  await expect(page.getByRole("list", { name: "动作列表" })).toHaveCount(0);
  await footer.getByRole("link", { name: "动作图鉴", exact: true }).click();
  await expect(page).toHaveURL(/catalog\/$/);
  await expect(page.getByRole("banner").getByRole("link", { name: /GitHub|项目仓库/ })).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("link", { name: "Free Exercise DB", exact: true })).toHaveCount(0);
  await expect(footer.getByRole("region", { name: "资料来源" }).getByRole("link")).toHaveCount(3);
  await expect(page.getByRole("list", { name: "训练肌群" })).toHaveCount(0);
  const count = page.locator("#result-count");
  await expect(count).toHaveText(`${exercises.length} 个动作`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const pagination = page.getByRole("navigation", { name: "动作图鉴翻页" });
  const cards = page.getByRole("list", { name: "动作列表" }).getByRole("listitem");
  await expect(cards).toHaveCount(24);
  const firstCard = await cards.first().getByRole("link").getAttribute("data-id");
  await pagination.getByRole("button", { name: "下一页" }).click();
  await expect(pagination.getByRole("status")).toContainText("第 2 /");
  await expect(page.getByRole("heading", { name: "全部动作", exact: true })).toBeFocused();
  await expect(cards.first().getByRole("link")).not.toHaveAttribute("data-id", firstCard ?? "");

  await page.getByRole("combobox", { name: "筛选来源" }).selectOption("RepDB");
  const repdb = exercises.filter((item) => (item.sources ?? [item.source]).some(({ title }) => title.startsWith("RepDB")));
  await expect(count).toHaveText(`${repdb.length} 个动作`);
  await expect(pagination.getByRole("status")).toContainText("第 1 /");

  await page.getByRole("searchbox").fill("invalid-filter-test");
  await expect(page.getByText("没有找到符合条件的动作。")).toBeVisible();
  await page.getByRole("button", { name: "清除筛选" }).click();
  await expect(count).toHaveText(`${exercises.length} 个动作`);
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.getByRole("searchbox").fill("zizhongtunqiao");
  await expect(count).toHaveText("1 个动作");
  await expect(page.getByRole("link", { name: /自重臀桥/ })).toBeVisible();

  await page.getByRole("link", { name: "浏览训练分类" }).click();
  await expect(page).toHaveURL(/muscles\/$/);
  const backMuscles = ["背阔肌", "中背部", "下背部", "斜方肌", "斜方肌中束", "菱形肌"];
  const backExercises = exercises.filter(({ muscle, movement_type }) => backMuscles.includes(muscle) && !["有氧", "拉伸"].includes(movement_type));
  const backCard = page.getByRole("list", { name: "训练肌群" }).getByRole("link", { name: /^背部/ });
  await expect(backCard).toContainText(`${backExercises.length} 个动作`);
  await backCard.click();
  await expect(page).toHaveURL(/catalog\/\?muscle=back$/);
  await expect(page.getByRole("list", { name: "训练肌群" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "背部动作" })).toBeFocused();
  await expect(count).toHaveText(`${backExercises.length} 个动作`);
  const muscleFilter = page.getByRole("combobox", { name: "筛选肌群" });
  const filterLabels = ["细分肌群", ...backMuscles, "大圆肌", "竖脊肌", "斜方肌上束", "斜方肌下束"];
  await expect.poll(async () => (await muscleFilter.getByRole("option").allTextContents()).sort()).toEqual(filterLabels.sort());
  await muscleFilter.selectOption("大圆肌");
  const teresMajorExercises = backExercises.filter(({ secondary_muscles }) => secondary_muscles?.includes("大圆肌"));
  expect(teresMajorExercises.length).toBeGreaterThan(0);
  await expect(count).toHaveText(`${teresMajorExercises.length} 个动作`);
  const pulldown = page.getByRole("link", { name: /正握宽距高位下拉/ });
  await expect(pulldown.locator("dt")).toHaveText(["目标肌群", "辅助肌群"]);
  await expect(pulldown.locator("dt")).toHaveClass(["sr-only", "sr-only"]);
  await expect(pulldown.getByText("背阔肌", { exact: true })).toBeVisible();
  await expect(pulldown.locator("dd").filter({ hasText: "大圆肌" })).toBeVisible();
  const gap = await pulldown.evaluate((card) =>
    card.querySelector("dl")!.getBoundingClientRect().top - card.querySelector('p[lang="en"]')!.getBoundingClientRect().bottom,
  );
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThanOrEqual(8);
  const muscleColors = await pulldown.locator("dd").evaluateAll((elements) => elements.map((element) => getComputedStyle(element).color));
  expect(new Set(muscleColors).size).toBe(2);
  await pulldown.click();
  await expect(page.getByRole("dialog").locator("#detail-secondary")).toContainText("大圆肌");
  await page.keyboard.press("Escape");
  await expect(muscleFilter).toHaveValue("大圆肌");
  await muscleFilter.selectOption("");
  await page.getByRole("button", { name: "入门", exact: true }).click();
  await expect(count).toHaveText(`${backExercises.filter((item) => item.difficulty === "beginner").length} 个动作`);
  const visibleCards = await cards.all();
  expect(visibleCards.length).toBeGreaterThan(0);
  for (const card of visibleCards) await expect(card.getByText("入门", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "背部动作" })).toBeVisible();
  await muscleFilter.selectOption("大圆肌");
  await page.getByRole("link", { name: "查看全部", exact: true }).click();
  await expect(muscleFilter).toHaveValue("");
  await expect(muscleFilter.getByRole("option", { name: "肱二头肌", exact: true })).toHaveCount(1);
});

test("the muscle atlas separates stretching, cardio and muscle browsing", async ({ page, context, request }) => {
  const response = await request.get("./manifest-lite.json");
  const { exercises }: { exercises: ExerciseListEntry[] } = await response.json();
  const stretching = exercises.filter(({ movement_type }) => movement_type === "拉伸").length;
  const cardio = exercises.filter(({ movement_type }) => movement_type === "有氧").length;

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./muscles/");
  const training = page.getByRole("list", { name: "训练类型" });
  const stretchingCard = training.getByRole("link", { name: /^拉伸/ });
  const cardioCard = training.getByRole("link", { name: /^有氧/ });
  await expect(stretchingCard).toContainText(`${stretching} 个动作`);
  await expect(cardioCard).toContainText(`${cardio} 个动作`);
  for (const card of [stretchingCard, cardioCard]) {
    await expect(card.locator("img")).toHaveJSProperty("naturalWidth", 480);
  }
  await expect(page.getByRole("region", { name: "按主要肌群浏览" })).toContainText(`${exercises.length - stretching - cardio} 个动作`);
  const sports = page.getByRole("region", { name: "按运动项目浏览" });
  await expect(sports.getByRole("link", { name: /^游泳与水上/ })).toContainText("7 个项目");
  await expect(sports.getByRole("link", { name: "全部运动项目", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await stretchingCard.click();
  const count = page.locator("#result-count");
  await expect(page).toHaveURL(/catalog\/\?type=stretching$/);
  await expect(page.getByRole("heading", { name: "拉伸动作" })).toBeFocused();
  await expect(count).toHaveText(`${stretching} 个动作`);
  await page.getByRole("searchbox").fill("不匹配的动作");
  await expect(count).toHaveText("0 个动作");
  await page.getByRole("link", { name: "返回训练分类" }).click();
  await cardioCard.click();
  await expect(page).toHaveURL(/catalog\/\?type=cardio$/);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(count).toHaveText(`${cardio} 个动作`);

  const search = page.getByRole("searchbox");
  await search.fill("Rope Jumping");
  const jumpRope = page.getByRole("list", { name: "动作列表" }).locator('[data-id="fedb-rope-jumping"]');
  await expect(jumpRope.getByRole("heading", { name: "跳绳", exact: true })).toBeVisible();
  await jumpRope.click();
  const detail = page.getByRole("dialog");
  await expect(detail.getByRole("heading", { name: "跳绳", exact: true })).toHaveAttribute("lang", "zh-CN");
  await expect(detail.getByText("Rope Jumping", { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/catalog\/\?type=cardio&exercise=fedb-rope-jumping$/);
  await detail.getByRole("button", { name: "复制动作链接" }).click();
  await expect(detail.getByText("已复制动作链接")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  await page.keyboard.press("Escape");
  await expect(jumpRope).toBeFocused();

  await page.goto("./exercise/?type=cardio&exercise=fedb-rope-jumping");
  await detail.getByRole("button", { name: "关闭详情" }).click();
  await expect(page).toHaveURL(/catalog\/\?type=cardio$/);
  await expect(count).toHaveText(`${cardio} 个动作`);
});

test("switches categories in place and clears filters when re-entering from the overview", async ({ page, isMobile }) => {
  await page.goto("./muscles/");
  const muscles = page.getByRole("list", { name: "训练肌群" });
  const back = muscles.getByRole("link", { name: /^背部/ });
  await back.click();
  const search = page.getByRole("searchbox");
  await search.fill("不匹配的动作");
  await page.getByRole("button", { name: "入门", exact: true }).click();
  await page.getByRole("link", { name: "返回训练分类" }).click();
  await back.click();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("button", { name: "全部难度" })).toHaveAttribute("aria-pressed", "true");

  const picker = page.getByRole("navigation", { name: "动作分类" });
  const toggle = page.getByRole("button", { name: /^切换分类/ });
  if (isMobile) {
    await expect(picker).toBeHidden();
    await expect(toggle).toContainText("背部");
    await toggle.press("Enter");
  } else {
    await expect(toggle).toBeHidden();
  }
  await expect(picker.getByRole("link", { name: "背部", exact: true })).toHaveAttribute("aria-current", "page");
  await picker.getByRole("link", { name: "有氧", exact: true }).press("Enter");
  await expect(page).toHaveURL(/catalog\/\?type=cardio$/);
  const cardioHeading = page.getByRole("heading", { name: "有氧动作", exact: true });
  if (isMobile) {
    await expect(picker).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(toggle).toContainText("有氧");
  } else {
    await expect(cardioHeading).toBeFocused();
    await expect(picker.getByRole("link", { name: "有氧", exact: true })).toHaveAttribute("aria-current", "page");
  }
  await page.goBack();
  await expect(page).toHaveURL(/catalog\/\?muscle=back$/);
  await expect(page.getByRole("heading", { name: "背部动作", exact: true })).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/catalog\/\?type=cardio$/);
  await expect(cardioHeading).toBeVisible();
});

test("can enter and retry the full sports directory after a counts request fails", async ({ page }) => {
  await page.route("**/activities.json", (route) => route.abort(), { times: 1 });
  await page.goto("./muscles/");
  const sports = page.getByRole("region", { name: "按运动项目浏览" });
  await expect(page.getByRole("list", { name: "训练类型" }).getByRole("link", { name: /^拉伸/ })).toBeVisible();
  await expect(sports.getByRole("status")).toHaveText("运动项目数量暂时无法加载。");
  await sports.getByRole("link", { name: "全部运动项目", exact: true }).click();
  const directory = page.getByRole("region", { name: "全部运动项目" });
  await expect(directory.getByRole("status")).toHaveText("运动项目暂时无法加载。");
  await directory.getByRole("button", { name: "重新加载项目" }).click();
  await expect(directory.getByRole("list", { name: "游泳与水上项目" }).getByRole("listitem")).toHaveCount(7);
  await expect(page).toHaveURL(/activities\/$/);
});

test("the full sports directory shows every group and category links focus the matching section", async ({ page }) => {
  await page.goto("./activities/");
  const directory = page.getByRole("region", { name: "全部运动项目" });
  await expect(directory.getByRole("heading", { level: 1 })).toBeVisible();
  const groups = directory.getByRole("list");
  await expect(groups).toHaveCount(5);
  await directory.getByRole("link", { name: "返回训练分类" }).click();
  await expect(page).toHaveURL(/muscles\/$/);
  await page.getByRole("link", { name: /^户外与爬山/ }).press("Enter");
  await expect(page).toHaveURL(/activities\/\?category=outdoor$/);
  const outdoor = directory.getByRole("heading", { name: "户外与爬山" });
  await expect(outdoor).toBeFocused();
  await expect(outdoor).toBeInViewport();
  await expect(groups).toHaveCount(5);
  await page.reload();
  await expect(outdoor).toBeInViewport();
  await expect(groups).toHaveCount(5);
});

test("keeps the theme across pages and gives catalog cards equal dimensions", async ({ page }) => {
  const longEquipment = "可调节训练凳与多功能双滑轮配重训练器";
  const longSecondary = ["腹肌", "髋内收肌群", "肱二头肌", "小腿肌群", "前臂肌群", "臀肌", "腘绳肌", "中背部", "股四头肌", "斜方肌"];
  await page.route("**/manifest-lite.json", async (route) => {
    const response = await route.fetch();
    const manifest: { schema_version: number; exercises: ExerciseListEntry[] } = await response.json();
    const exercises = manifest.exercises.slice(0, 12);
    exercises[4] = {
      ...exercises[4],
      name: "使用可调节训练凳进行的坐姿单臂交替哑铃肩部推举动作",
      english_name: "Alternating Single-Arm Seated Dumbbell Shoulder Press with Adjustable Bench",
      equipment: longEquipment,
      secondary_muscles: longSecondary,
      artwork: null,
    };
    await route.fulfill({ response, json: { ...manifest, exercises } });
  });

  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  const root = page.locator("html");
  await expect(root).toHaveCSS("color-scheme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveCSS("color-scheme", "dark");
  await page.getByRole("button", { name: "切换到浅色模式" }).press("Space");
  await expect(root).toHaveCSS("color-scheme", "light");
  await page.getByRole("link", { name: "按分类浏览" }).click();
  await expect(page).toHaveURL(/muscles\/$/);
  await expect(root).toHaveCSS("color-scheme", "light");
  await page.getByRole("link", { name: "查看全部动作" }).click();
  await expect(page).toHaveURL(/catalog\/$/);
  await expect(root).toHaveCSS("color-scheme", "light");
  await page.reload();
  await expect(page.getByRole("button", { name: "切换到深色模式" })).toBeVisible();
  await expect(root).toHaveCSS("color-scheme", "light");

  const gallery = page.getByRole("list", { name: "动作列表" });
  const cards = gallery.getByRole("link");
  await expect(cards).toHaveCount(12);
  const auxiliary = gallery.getByText(longSecondary.join("、"), { exact: true });
  await expect(auxiliary).toBeVisible();
  expect(await auxiliary.evaluate((element) => element.scrollHeight === element.clientHeight && element.scrollWidth === element.clientWidth)).toBe(true);
  const curl = cards.filter({ has: page.getByRole("heading", { name: "站姿哑铃弯举", exact: true }) });
  await expect(curl.locator("dd")).toHaveText(["肱二头肌"]);
  const sizes = await cards.evaluateAll((elements) => elements.map((card) => {
    const { width, height } = card.getBoundingClientRect();
    return { width, height };
  }));
  const [first, ...remaining] = sizes;
  for (const { width, height } of remaining) {
    expect(Math.abs(width - first.width)).toBeLessThan(1);
    expect(Math.abs(height - first.height)).toBeLessThan(1);
  }
  const equipment = cards.first().getByTitle("哑铃", { exact: true });
  const insets = await equipment.evaluate((label) => {
    const card = label.closest("a")!.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents(label);
    const bounds = text.getBoundingClientRect();
    return [card.right - bounds.right, card.bottom - bounds.bottom];
  });
  for (const inset of insets) {
    expect(inset).toBeGreaterThan(0);
    expect(inset).toBeLessThan(20);
  }
  expect(await gallery.getByTitle(longEquipment).evaluate((label) => label.scrollWidth > label.clientWidth)).toBe(true);

  await page.getByRole("button", { name: "切换到深色模式" }).click();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveCSS("color-scheme", "dark");
  await cards.first().click();
  const detail = page.getByRole("dialog");
  await expect(detail).toBeVisible();
  await expect(root).toHaveCSS("color-scheme", "dark");
  await detail.getByRole("button", { name: "关闭详情" }).click();
  await page.getByRole("link", { name: "Exercise Art 首页" }).click();
  await expect(page).toHaveURL(/exercise-art-catalog\/$/);
});

test("detail keeps history, keyboard focus, share URL and GIF download", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./catalog/?muscle=glutes");
  await page.getByRole("button", { name: /有动图/ }).click();
  await page.getByRole("searchbox").fill("zizhongtunqiao");
  const trigger = page.getByRole("link", { name: /自重臀桥/ });
  await trigger.click();
  const detail = page.getByRole("dialog", { name: "自重臀桥" });
  await expect(detail).toBeVisible();
  await expect(page).toHaveURL(/\/exercise-art-catalog\/catalog\/\?muscle=glutes&exercise=glute-bridge$/);
  await expect(page.locator("#result-count")).toHaveText("1 个动作");
  await detail.getByRole("button", { name: "播放动图" }).click();
  await expect(detail.locator("#detail-image")).toHaveAttribute("src", /\/exercise-art-catalog\/assets\/glute-bridge-loop\.gif$/);
  await expect(detail.locator("#detail-steps")).toHaveAttribute("lang", "zh-CN");
  await detail.getByRole("button", { name: "English" }).click();
  await expect(detail.locator("#detail-steps")).toHaveAttribute("lang", "en");
  await expect(detail.getByRole("button", { name: "停止动图" })).toBeVisible();
  const download = page.waitForEvent("download");
  await detail.getByRole("link", { name: "下载 GIF" }).click();
  expect((await download).suggestedFilename()).toBe("glute-bridge-loop.gif");
  await detail.getByRole("button", { name: "复制动作链接" }).click();
  await expect(detail.getByText("已复制动作链接")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());

  await page.keyboard.press("Escape");
  await expect(detail).toHaveCount(0);
  await expect(page).toHaveURL(/\/catalog\/\?muscle=glutes$/);
  await expect(page.getByRole("searchbox")).toHaveValue("zizhongtunqiao");
  await expect(trigger).toBeFocused();
  await page.goForward();
  await expect(detail).toBeVisible();
  await expect(detail.getByRole("button", { name: "播放动图" })).toBeVisible();
  await expect(detail.locator("#detail-steps")).toHaveAttribute("lang", "zh-CN");

  await page.goto("./?exercise=fedb-barbell-curl");
  const curl = page.getByRole("dialog", { name: "杠铃弯举" });
  await expect(page).toHaveURL(/\/catalog\/\?exercise=fedb-barbell-curl$/);
  const languages = curl.getByRole("group", { name: "动作步骤语言" });
  const chinese = languages.getByRole("button", { name: "中文" });
  const english = languages.getByRole("button", { name: "English" });
  const steps = curl.locator("#detail-steps");
  await expect(curl.getByRole("heading", { name: "动作步骤" })).toBeVisible();
  await expect(chinese).toHaveAttribute("aria-pressed", "true");
  await expect(steps).toHaveAttribute("lang", "zh-CN");
  await expect(steps.getByRole("listitem").first()).toContainText(/\p{Script=Han}/u);
  await english.press("Space");
  await expect(english).toHaveAttribute("aria-pressed", "true");
  await expect(steps).toHaveAttribute("lang", "en");
  await expect(steps.getByRole("listitem").first()).toHaveText(
    "Stand up with your torso upright while holding a barbell at a shoulder-width grip. The palm of your hands should be facing forward and the elbows should be close to the torso. This will be your starting position.",
  );
  await chinese.click();
  await expect(steps).toHaveAttribute("lang", "zh-CN");

  await page.goto("./?exercise=repdb-dead-bug-hold");
  const reference = page.getByRole("dialog", { name: "死虫式静态保持" });
  await expect(reference.getByText("请在下方动作参考查看原站说明。")).toBeVisible();
  await expect(reference.getByRole("group", { name: "动作步骤语言" })).toHaveCount(0);
  await reference.getByRole("button", { name: "关闭详情" }).click();
  await expect(page).toHaveURL(/\/catalog\/$/);
  await expect(page.getByRole("heading", { name: "全部动作" })).toBeFocused();
});

test("details show training targets without source links", async ({ page, request }) => {
  const examples = [
    { id: "glute-bridge", sets: "3 组", amount: "每组 12–15 次" },
    { id: "forearm-plank", sets: "3 组", amount: "每组 20–60 秒" },
    { id: "fedb-side-bridge", sets: "3 组", amount: "每组 15–45 秒 / 侧" },
    { id: "dumbbell-curl", sets: "1–3 组", amount: "每组 8–12 次" },
    { id: "fedb-kneeling-hip-flexor", sets: "3–5 组", amount: "每组 10–30 秒 / 侧" },
    { id: "fedb-childs-pose", sets: "3–5 组", amount: "每组 10–30 秒" },
    { id: "fedb-front-box-jump", sets: "3 组", amount: "每组 2–5 次" },
    { id: "fedb-hang-clean", sets: "5 组", amount: "每组 3 次" },
    { id: "fedb-rope-jumping", sets: "3 轮", amount: "每轮 20–30 秒" },
    { id: "fedb-rowing-stationary", sets: "1–4 轮", amount: "每轮 3–5 分钟" },
  ];

  const volume = page.getByRole("dialog").locator("#detail-training-volume");
  for (const { id, sets, amount } of examples) {
    await page.goto(`./catalog/?exercise=${id}`);
    await expect(volume.getByText(sets, { exact: true })).toBeVisible();
    await expect(volume.getByText(amount, { exact: true })).toBeVisible();
    await expect(volume.getByRole("link")).toHaveCount(0);
  }

  await page.goto("./catalog/?exercise=fedb-bicycling");
  await expect(volume).toHaveText("单次时长 20–30 分钟");

  await page.goto("./catalog/?exercise=fedb-jogging-treadmill");
  await expect(volume.getByText("8 轮", { exact: true })).toBeVisible();
  await expect(volume.getByText("每轮 1 分钟", { exact: true })).toBeVisible();
  await expect(volume.getByText("轮间恢复 90 秒", { exact: true })).toBeVisible();

  const response = await request.get("./exercise-details/fedb-bicycling.json");
  const { exercise } = await response.json();
  expect(exercise.training_volume).toMatchObject({
    kind: "rounds",
    sets: [1, 1],
    amount: [1200, 1800],
    continuous: true,
    source: { title: "Cycling UK · 骑行入门", url: "https://www.cyclinguk.org/article/getting-fit-through-cycling" },
  });
});

test("recover from a failed catalog request", async ({ page }) => {
  await page.route("**/manifest-lite.json", (route) => route.abort());
  await page.goto("./catalog/");
  await expect(page.getByText("动作目录暂时无法加载。")).toBeVisible();
  await page.unroute("**/manifest-lite.json");
  await page.getByRole("button", { name: "重新加载" }).click();
  await expect(page.getByRole("button", { name: /全部动作/ })).toBeVisible();
});

test("data integration copies the lite address and downloads either catalog", async ({ page, context, request }) => {
  const index = await request.get("./manifest-lite.json");
  const full = await request.get("./manifest.json");
  const activities = await request.get("./activities.json");
  expect(index.ok() && full.ok() && activities.ok()).toBe(true);
  expect((await index.body()).length).toBeLessThan((await full.body()).length / 2);

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./muscles/");
  const header = page.getByRole("banner");
  const trigger = header.getByRole("button", { name: "数据接入" });
  const theme = header.getByRole("button", { name: /^切换到/ });
  expect((await trigger.boundingBox())?.y).toBe((await theme.boundingBox())?.y);
  await trigger.click();
  const guide = page.getByRole("dialog", { name: "数据接入" });
  await expect(guide.getByLabel("数据接入代码")).toContainText("new URL(entry.detail, indexURL)");
  await guide.getByRole("button", { name: "复制目录地址" }).click();
  await expect(guide.getByRole("status")).toHaveText("已复制轻量目录地址");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(index.url());

  for (const { label, url, filename } of [
    { label: "下载轻量目录", url: index.url(), filename: "exercise-art-catalog-lite.json" },
    { label: "下载完整目录", url: full.url(), filename: "exercise-art-catalog.json" },
    { label: "下载运动项目数据", url: activities.url(), filename: "exercise-art-activities.json" },
  ]) {
    const link = guide.getByRole("link", { name: label });
    await expect(link).toHaveAttribute("href", url);
    const download = page.waitForEvent("download");
    await link.click();
    expect((await download).suggestedFilename()).toBe(filename);
  }

  await page.keyboard.press("Escape");
  await expect(guide).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.getByRole("contentinfo").getByRole("button", { name: "数据接入" }).click();
  await expect(guide).toBeVisible();
});

test("opens the heat formulas to the right of data integration", async ({ page }) => {
  await page.goto("./");
  const header = page.getByRole("banner");
  const formula = header.getByRole("button", { name: "热量公式" });
  const data = header.getByRole("button", { name: "数据接入" });
  const dataPosition = await data.boundingBox();
  const formulaPosition = await formula.boundingBox();
  expect(formulaPosition?.x).toBeGreaterThan(dataPosition?.x ?? 0);
  expect(formulaPosition?.y).toBe(dataPosition?.y);
  await formula.press("Enter");
  const dialog = page.getByRole("dialog", { name: "热量计算公式" });
  await expect(dialog.getByText("总消耗（kcal）", { exact: true })).toBeVisible();
  await expect(dialog.getByText("静息消耗（kcal）", { exact: true })).toBeVisible();
  await expect(dialog.getByText("≈ 体重（kg）× 同一时段的分钟数 ÷ 60", { exact: true })).toBeVisible();
  await expect(dialog.getByText(/max\(总消耗 − 同时段的静息消耗, 0\)/)).toBeVisible();
  await dialog.getByText("个人静息消耗参考", { exact: true }).click();
  await expect(dialog.getByText(/6\.25 × 身高 − 5 × 年龄/)).toBeVisible();
  await expect(dialog.getByText("活动消耗（kcal）", { exact: true })).toBeVisible();
  await expect(dialog.getByText(/max\(MET − 1, 0\)/)).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "跑步机按速度和坡度估算" })).toBeVisible();
  await expect(dialog.getByText(/VO₂ = 3\.5 \+ 0\.2 × S \+ 0\.9 × S × G/)).toBeVisible();
  await dialog.getByText("划船机功率对照表", { exact: true }).click();
  await expect(dialog.getByRole("cell", { name: "02073" })).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "力量训练按组估算" })).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "按相对负重选择强度" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(formula).toBeFocused();

  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["./", "./muscles/"]) {
    await page.goto(path);
    await expect(formula).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await formula.click();
    await expect(dialog.getByRole("button", { name: "关闭热量公式" })).toBeVisible();
    await dialog.getByRole("button", { name: "关闭热量公式" }).click();
  }
});

test("browse activity categories and share energy inputs across activities and actions", async ({ page }) => {
  const jsonRequests: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith(".json")) jsonRequests.push(path);
  });
  await page.goto("./muscles/");
  await page.getByRole("link", { name: "全部运动项目", exact: true }).click();
  const sports = page.getByRole("region", { name: "全部运动项目" });
  await expect(sports.getByRole("heading", { level: 1 })).toBeFocused();
  const swimming = sports.getByRole("button", { name: /^自由泳 休闲慢速/ });
  await expect(swimming).not.toContainText(/\bMET\b/);
  await swimming.click();
  const calculator = page.getByRole("dialog").getByRole("region", { name: "热量估算" });
  const result = calculator.getByRole("status");
  const weight = calculator.getByRole("spinbutton", { name: "体重（kg）" });
  const duration = calculator.getByRole("spinbutton", { name: "活动时长（分钟）" });
  await expect(weight).toHaveValue("70");
  await expect(duration).toHaveValue("30");
  await expect(result).toContainText("运动额外消耗");
  await expect(result).toContainText("总消耗（含静息）");
  await expect(result).toContainText("约 168 kcal");
  await expect(result).toContainText("约 203 kcal");
  await weight.fill("80");
  await duration.fill("45");
  await expect(result).toContainText("约 348 kcal");
  await expect(result).toContainText("约 288 kcal");
  await weight.fill("");
  await expect(weight).toHaveValue("");
  await expect(result).not.toContainText("kcal");
  await weight.blur();
  await expect(weight).toHaveValue("80");
  await expect(calculator.getByText("计算公式", { exact: true })).toHaveCount(0);
  await expect(calculator).not.toContainText(/\bMET\b/);
  await page.keyboard.press("Escape");
  await expect(swimming).toBeFocused();

  await sports.getByRole("button", { name: /^爬山/ }).click();
  await expect(page).toHaveURL(/activities\/$/);
  expect(jsonRequests.filter((path) => path.endsWith("/activities.json"))).toEqual(["/exercise-art-catalog/activities.json"]);
  await expect(weight).toHaveValue("80");
  await expect(duration).toHaveValue("45");
  await expect(result).toContainText("约 420 kcal");
  await expect(result).toContainText("约 360 kcal");
  await expect(calculator.getByRole("link", { name: "估算依据" })).toHaveAttribute("href", "https://pacompendium.com/walking/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("./catalog/?exercise=glute-bridge");
  await expect(weight).toHaveValue("80");
  const method = calculator.getByRole("combobox", { name: "估算方式" });
  await method.selectOption("time");
  await expect(duration).toHaveValue("45");
  await page.reload();
  await expect(weight).toHaveValue("80");
  await method.selectOption("time");
  await expect(duration).toHaveValue("45");

  await page.evaluate(() => {
    localStorage.setItem("exercise-art.energy-inputs", JSON.stringify({ state: { weight: "82", duration: "" }, version: 0 }));
  });
  await page.reload();
  await expect(weight).toHaveValue("82");
  await method.selectOption("time");
  await expect(duration).toHaveValue("30");
});

test("all exercises have an estimate with a traceable basis", async ({ page, request }) => {
  const response = await request.get("./manifest.json");
  const { exercises }: { exercises: Exercise[] } = await response.json();
  expect(exercises.length).toBeGreaterThan(0);
  for (const exercise of exercises) {
    expect(exercise.energy_profiles?.length, exercise.id).toBeGreaterThan(0);
    expect(["activity_match", "category_proxy"]).toContain(exercise.energy_estimation_basis);
  }
  await page.goto("./catalog/?exercise=bodyweight-squat");
  const calculator = page.getByRole("dialog").getByRole("region", { name: "热量估算" });
  await expect(calculator.getByText("计算公式", { exact: true })).toHaveCount(0);
  await expect(calculator).not.toContainText(/\bMET\b/);
  await calculator.getByRole("spinbutton", { name: "体重（kg）" }).fill("70");
  await expect(calculator.getByRole("combobox", { name: "估算方式" })).toHaveValue("sets");
  await calculator.getByRole("spinbutton", { name: "组数", exact: true }).fill("4");
  const reps = calculator.getByRole("spinbutton", { name: "每组次数" });
  await reps.fill("12");
  await calculator.getByRole("spinbutton", { name: "每次动作时长（秒）" }).fill("5");
  await calculator.getByRole("spinbutton", { name: "组间休息（秒）" }).fill("90");
  await calculator.getByRole("spinbutton", { name: "额外负重（kg，可选）" }).fill("10");
  const result = calculator.getByRole("status");
  await expect(result).toContainText("动作 4 分钟 · 组间休息 4.5 分钟");
  await expect(result).toContainText("累计负重 480 kg");
  await expect(result).toContainText("约 21 kcal");
  await expect(result).toContainText("约 11 kcal");
  await reps.fill("");
  await expect(result).not.toContainText("kcal");
  await reps.fill("12");
  await calculator.getByRole("combobox", { name: "估算方式" }).selectOption("time");
  await calculator.getByRole("spinbutton", { name: "活动时长（分钟）" }).fill("20");
  await expect(calculator.getByRole("status")).toContainText("约 70 kcal");
  await calculator.getByRole("combobox", { name: "活动强度" }).selectOption("02057");
  await expect(calculator.getByRole("status")).toContainText("约 152 kcal");
  await page.goto("./catalog/?exercise=glute-bridge");
  await expect(calculator.getByText("同类活动估算")).toBeVisible();
  await expect(calculator.getByRole("status")).toContainText("kcal");
  await page.goto("./catalog/?exercise=forearm-plank");
  await expect(calculator.getByRole("spinbutton", { name: "每组动作时长（秒）" })).toBeVisible();
  await expect(calculator.getByRole("spinbutton", { name: "每组次数" })).toHaveCount(0);
});

test("accepts speed and grade by treadmill segment with a quick estimate fallback", async ({ page }) => {
  await page.goto("./catalog/?exercise=fedb-walking-treadmill");
  const calculator = page.getByRole("dialog").getByRole("region", { name: "热量估算" });
  const method = calculator.getByRole("combobox", { name: "估算方式" });
  await expect(method).toHaveValue("time");
  await expect(calculator.getByRole("spinbutton", { name: "坡度（%）" })).toHaveCount(0);
  await method.selectOption("device");
  const first = calculator.getByRole("group", { name: "第 1 段" });
  const result = calculator.getByRole("status");
  await first.getByRole("spinbutton", { name: "速度（km/h）" }).fill("5");
  await expect(result).not.toContainText("kcal");
  const grade = first.getByRole("spinbutton", { name: "坡度（%）" });
  await grade.fill("0");
  await expect(result).toContainText("约 118 kcal");
  await grade.fill("6");
  await expect(result).toContainText("约 208 kcal");
  await grade.fill("18");
  await expect(result).toContainText("约 388 kcal");
  await grade.fill("18.5");
  await expect(result).toContainText("约 396 kcal");
  await grade.fill("-1");
  await expect(first).toContainText("超出范围");
  await expect(result).not.toContainText("kcal");
  await grade.fill("6");

  await first.getByRole("spinbutton", { name: "这段时长（分钟）" }).fill("10");
  await calculator.getByRole("button", { name: "添加一段" }).click();
  const second = calculator.getByRole("group", { name: "第 2 段" });
  await second.getByRole("combobox", { name: "运动方式" }).selectOption("run");
  await second.getByRole("spinbutton", { name: "速度（km/h）" }).fill("9");
  await second.getByRole("spinbutton", { name: "坡度（%）" }).fill("0");
  await second.getByRole("spinbutton", { name: "这段时长（分钟）" }).fill("10");
  await expect(result).toContainText("约 181 kcal");
  await expect(result).toContainText("约 158 kcal");
  await method.selectOption("time");
  await expect(calculator.getByRole("spinbutton", { name: "活动时长（分钟）" })).toHaveValue("30");
  await method.selectOption("device");
  await expect(result).toContainText("约 181 kcal");
});

test("estimates cycling and rowing from their respective power bands", async ({ page }) => {
  const cases = [
    { id: "fedb-bicycling-stationary", result: 210, active: 175, band: "90–100" },
    { id: "fedb-rowing-stationary", result: 263, active: 228, band: "100–149" },
  ];
  for (const activity of cases) {
    await page.goto(`./catalog/?exercise=${activity.id}`);
    const calculator = page.getByRole("dialog").getByRole("region", { name: "热量估算" });
    await calculator.getByRole("combobox", { name: "估算方式" }).selectOption("device");
    await expect(calculator.getByRole("spinbutton", { name: "坡度（%）" })).toHaveCount(0);
    await calculator.getByRole("spinbutton", { name: "平均功率（W）" }).fill("100");
    const result = calculator.getByRole("status");
    await expect(result).toContainText(`约 ${activity.result} kcal`);
    await expect(result).toContainText(`约 ${activity.active} kcal`);
    await expect(result).toContainText(`参考功率档：${activity.band} W`);
    await expect(calculator).not.toContainText(/\bMET\b/);
  }
});

test("uses relative load to recalculate calories and shows a range without a valid maximum", async ({ page }) => {
  await page.goto("./catalog/?exercise=lat-pulldown");
  const calculator = page.getByRole("dialog").getByRole("region", { name: "热量估算" });
  const intensity = calculator.getByRole("combobox", { name: "活动强度" });
  const load = calculator.getByRole("spinbutton", { name: "额外负重（kg，可选）" });
  const max = calculator.getByRole("spinbutton", { name: "同动作单次最大重量（kg，可选）" });
  const result = calculator.getByRole("status");
  await expect(intensity).toHaveValue("");
  await calculator.getByRole("spinbutton", { name: "组数", exact: true }).fill("4");
  await calculator.getByRole("spinbutton", { name: "每组次数" }).fill("8");
  await calculator.getByRole("spinbutton", { name: "每次动作时长（秒）" }).fill("3");
  await calculator.getByRole("spinbutton", { name: "组间休息（秒）" }).fill("60");
  await load.fill("60");
  await expect(result).toContainText("累计负重 1,920 kg");
  await expect(result).toContainText("约 11–16 kcal");
  await expect(result).toContainText("约 6–10 kcal");

  await max.fill("75");
  await expect(result).toContainText("相对负重约 80% · 高强度抗阻训练");
  await expect(result).toContainText("约 16 kcal");
  await load.fill("45");
  await expect(result).toContainText("相对负重约 60% · 常规抗阻训练");
  await expect(result).toContainText("约 11 kcal");
  await max.fill("40");
  await expect(max).toHaveAttribute("aria-invalid", "true");
  await expect(result).toContainText("约 11–16 kcal");

  await intensity.selectOption("02050");
  await expect(max).toHaveCount(0);
  await expect(result).toContainText("约 16 kcal");
  await expect(result).not.toContainText("约 11–16 kcal");
});

test("defaults barbell bench press to the one-set study and labels the optional MET estimate by time scope", async ({ page }) => {
  await page.goto("./catalog/?exercise=fedb-barbell-bench-press-medium-grip");
  const calculator = page.getByRole("dialog").getByRole("region", { name: "热量估算" });
  const method = calculator.getByRole("combobox", { name: "估算方式" });
  await expect(method).toHaveValue("study");
  await expect(calculator.getByText("一组史密斯机平板卧推至力竭")).toBeVisible();
  await expect(calculator.getByText("约 8–12 kcal", { exact: true })).toBeVisible();
  await expect(calculator.getByRole("link", { name: /Scott/ })).toHaveAttribute("href", "https://pubmed.ncbi.nlm.nih.gov/20703175/");
  await expect(calculator.getByRole("status")).toHaveCount(0);

  await method.selectOption("sets");
  await calculator.getByRole("combobox", { name: "活动强度" }).selectOption("02050");
  const result = calculator.getByRole("status");
  await expect(result).toContainText("总消耗（含静息）");
  await expect(result).toContainText("所填时段的粗估");
  await expect(calculator).not.toContainText(/\bMET\b/);
  await expect(result).toContainText("约 3 kcal");
  await expect(result).toContainText("最后一组做完后的恢复未计入");

  await method.selectOption("study");
  await expect(calculator.getByText("约 8–12 kcal", { exact: true })).toBeVisible();
  await page.goto("./catalog/?exercise=fedb-smith-machine-bench-press");
  await expect(method).toHaveValue("study");
  await expect(calculator.getByText("约 8–12 kcal", { exact: true })).toBeVisible();
});

test("catalog requests only the lite index and the opened detail, then reuses the detail", async ({ page }) => {
  const jsonRequests: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith(".json")) jsonRequests.push(path);
  });
  await page.goto("./catalog/");
  await page.getByRole("searchbox").fill("zizhongtunqiao");
  const card = page.getByRole("link", { name: /自重臀桥/ });
  await expect(card).toBeVisible();
  expect(jsonRequests).toEqual(["/exercise-art-catalog/manifest-lite.json"]);

  const detailPattern = "**/exercise-details/glute-bridge.json";
  await page.route(detailPattern, (route) => route.abort());
  await card.click();
  const detail = page.getByRole("dialog", { name: "自重臀桥" });
  await expect(detail.getByRole("status")).toHaveText("动作详情暂时无法加载。");
  await page.unroute(detailPattern);
  await detail.getByRole("button", { name: "重新加载详情" }).click();
  await expect(detail.locator("#detail-steps")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toBeFocused();
  await card.click();
  await expect(detail.locator("#detail-steps")).toBeVisible();
  expect(jsonRequests).toEqual([
    "/exercise-art-catalog/manifest-lite.json",
    "/exercise-art-catalog/exercise-details/glute-bridge.json",
    "/exercise-art-catalog/exercise-details/glute-bridge.json",
  ]);
});

test("animation metadata reports published bytes and playback requests one format", async ({ page, request }) => {
  const response = await request.get("./manifest.json");
  const { exercises }: { exercises: Exercise[] } = await response.json();
  const animations = exercises.filter((item) => item.animation);
  for (const item of animations) {
    const gif = item.animation_formats?.gif;
    if (!gif) throw new Error(`Missing GIF metadata for ${item.id}`);
    expect(gif.path).toBe(item.animation);
    const file = await request.get(`./${gif.path}`);
    expect(file.ok()).toBe(true);
    expect(file.headers()["content-type"]).toContain("image/gif");
    expect((await file.body()).length).toBe(gif.bytes);
  }

  const item = animations.find((exercise) => exercise.animation_formats?.webp);
  const formats = item?.animation_formats;
  if (!item || !formats?.webp) return;

  const animatedPaths = new Set(animations.flatMap(({ animation_formats: variants }) =>
    [variants?.gif.path, variants?.webp?.path].filter((path) => path !== undefined)
      .map((path) => new URL(path, response.url()).pathname),
  ));
  const gifPath = formats.gif.path;
  const webpPath = formats.webp.path;
  const fetched: string[] = [];
  page.on("request", (pending) => {
    const path = new URL(pending.url()).pathname;
    if (animatedPaths.has(path)) fetched.push(path);
  });

  await page.goto("./#catalog");
  const card = page.locator(`.exercise-card[data-id="${item.id}"]`);
  await expect(card).toBeVisible();
  const coverURL = new URL(item.artwork ?? "", response.url()).href;
  await expect(card.locator("img")).toHaveAttribute("src", coverURL);
  expect(fetched).toEqual([]);

  await page.goto(`./exercise/?exercise=${item.id}`);
  const detail = page.getByRole("dialog", { name: item.name });
  await expect(detail).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/catalog/\\?exercise=${item.id}$`));
  await expect(detail.locator("#detail-image")).toHaveJSProperty("currentSrc", coverURL);
  await expect(detail.locator("picture source")).toHaveCount(0);
  expect(fetched).toEqual([]);
  const loaded = page.waitForResponse((asset) => new URL(asset.url()).pathname.endsWith(webpPath));
  await detail.getByRole("button", { name: "播放动图" }).click();
  const image = await loaded;
  expect((await image.body()).length).toBe(formats.webp.bytes);
  expect(formats.webp.bytes).toBeLessThan(formats.gif.bytes);
  await expect(detail.locator("#detail-image")).toHaveJSProperty("currentSrc", image.url());
  expect(fetched).toEqual([new URL(image.url()).pathname]);
  await expect(detail.getByRole("link", { name: "下载 GIF" })).toHaveAttribute("href", new URL(gifPath, response.url()).href);
  await detail.getByRole("button", { name: "停止动图" }).click();
  await expect(detail.locator("#detail-image")).toHaveJSProperty("currentSrc", coverURL);
  await expect(detail.locator("picture source")).toHaveCount(0);
  expect(fetched).toEqual([new URL(image.url()).pathname]);
});
