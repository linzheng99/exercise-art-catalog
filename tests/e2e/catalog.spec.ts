import { expect, test } from "@playwright/test";
import type { Exercise } from "../../src/lib/catalog";

test("the published subpath supports catalog search, filters and pagination", async ({ page, request }) => {
  const response = await request.get("./manifest.json");
  expect(response.ok()).toBe(true);
  const { exercises }: { exercises: Exercise[] } = await response.json();

  await page.goto("./#catalog");
  const count = page.locator("#result-count");
  await expect(count).toHaveText(`${exercises.length} 个动作`);
  await expect(page.getByAltText("杠铃架在肩前的深蹲姿势，橙色标出大腿前侧")).toHaveJSProperty("complete", true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const pagination = page.getByRole("navigation", { name: "动作图鉴翻页" });
  const cards = page.getByRole("list", { name: "动作列表" }).getByRole("listitem");
  await expect(cards).toHaveCount(24);
  const firstCard = await cards.first().getByRole("button").getAttribute("data-id");
  await pagination.getByRole("button", { name: "下一页" }).click();
  await expect(pagination.getByRole("status")).toContainText("第 2 /");
  await expect(page.getByRole("heading", { name: "动作图鉴", exact: true })).toBeFocused();
  await expect(cards.first().getByRole("button")).not.toHaveAttribute("data-id", firstCard ?? "");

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
  await expect(page.getByRole("button", { name: /自重臀桥/ })).toBeVisible();
});

test("detail keeps history, keyboard focus, share URL and GIF download", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./");
  await page.getByRole("button", { name: /有动图/ }).click();
  const trigger = page.getByRole("button", { name: /自重臀桥/ });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "自重臀桥" });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/exercise-art-catalog\/\?exercise=glute-bridge$/);
  await dialog.getByRole("button", { name: "播放动图" }).click();
  await expect(dialog.locator("#detail-image")).toHaveAttribute("src", /\/exercise-art-catalog\/assets\/glute-bridge-loop\.gif$/);
  await expect(dialog.locator("#detail-steps")).toHaveAttribute("lang", "zh-CN");
  await dialog.getByRole("button", { name: "English" }).click();
  await expect(dialog.locator("#detail-steps")).toHaveAttribute("lang", "en");
  await expect(dialog.getByRole("button", { name: "停止动图" })).toBeVisible();
  const download = page.waitForEvent("download");
  await dialog.getByRole("link", { name: "下载 GIF" }).click();
  expect((await download).suggestedFilename()).toBe("glute-bridge-loop.gif");
  await dialog.getByRole("button", { name: "复制动作链接" }).click();
  await expect(dialog.getByText("已复制动作链接")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/exercise-art-catalog\/$/);
  await expect(trigger).toBeFocused();
  await page.goForward();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "播放动图" })).toBeVisible();
  await expect(dialog.locator("#detail-steps")).toHaveAttribute("lang", "zh-CN");

  await page.goto("./?exercise=fedb-barbell-curl");
  const curl = page.getByRole("dialog", { name: "杠铃弯举" });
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
});

test("recover from a failed catalog request", async ({ page }) => {
  await page.route("**/manifest.json", (route) => route.abort());
  await page.goto("./");
  await expect(page.getByText("动作目录暂时无法加载。")).toBeVisible();
  await page.unroute("**/manifest.json");
  await page.getByRole("button", { name: "重新加载" }).click();
  await expect(page.getByRole("button", { name: /全部动作/ })).toBeVisible();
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

  await page.goto(`./?exercise=${item.id}`);
  const dialog = page.getByRole("dialog", { name: item.name });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#detail-image")).toHaveJSProperty("currentSrc", coverURL);
  await expect(dialog.locator("picture source")).toHaveCount(0);
  expect(fetched).toEqual([]);
  const loaded = page.waitForResponse((asset) => new URL(asset.url()).pathname.endsWith(webpPath));
  await dialog.getByRole("button", { name: "播放动图" }).click();
  const image = await loaded;
  expect((await image.body()).length).toBe(formats.webp.bytes);
  expect(formats.webp.bytes).toBeLessThan(formats.gif.bytes);
  await expect(dialog.locator("#detail-image")).toHaveJSProperty("currentSrc", image.url());
  expect(fetched).toEqual([new URL(image.url()).pathname]);
  await expect(dialog.getByRole("link", { name: "下载 GIF" })).toHaveAttribute("href", new URL(gifPath, page.url()).href);
  await dialog.getByRole("button", { name: "停止动图" }).click();
  await expect(dialog.locator("#detail-image")).toHaveJSProperty("currentSrc", coverURL);
  await expect(dialog.locator("picture source")).toHaveCount(0);
  expect(fetched).toEqual([new URL(image.url()).pathname]);
});
