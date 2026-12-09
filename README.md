# Exercise Art Catalog

一个运动动作图鉴，收录训练肌群、器械和动作参考。原创图使用灰白 3D 人体，并用橙色标出重点训练部位。

884 个动作均有透明 PNG 封面，其中 796 个动态动作配有循环动图，88 个静态保持动作使用单张封面。插画、动图与提示词按 111 个批次记录。运行 `npm run artwork:queue` 可核对素材覆盖情况。[批次记录](sources/artwork/previews/README.md)

## 图鉴内容

- **查找动作**　从首页选择「按分类浏览」，进入训练类型、主要肌群与运动项目总览。打开「动作图鉴」后可直接切换拉伸、有氧或主要肌群，手机上点「切换分类」展开。动作仍可按难度、器械或细分肌群筛选，每页显示 24 个动作。选中训练部位时，细分肌群仅列出该部位在当前目录中有动作匹配的肌肉。打开「全部动作」可搜索整个目录。
- **浏览运动项目**　从「训练分类」进入「全部运动项目」（`activities/`），同页按水上、户外、球类、冰雪及身心舞蹈展示具体项目。也可点分类卡片直接定位到组内，例如 `activities/?category=outdoor`。点击项目打开热量估算弹窗，运动项目和图鉴动作共用体重和活动时长。
- **安排一周训练**　从页眉进入「训练计划」。选择目标、水平和训练分化，查看当天动作、训练量和恢复安排。
- **查看动作**　点击卡片后在动作列表上打开详情弹窗，查看参考组数和每组次数或时长。步骤默认显示中文，点 **English** 可查看英文。原创动作档案还提供常见错误，仅有来源链接的条目可从详情打开原站说明。
- **复用插画**　可下载透明 PNG，并从页脚的「数据接入」复制轻量目录地址、查看代码示例或下载 JSON。

## 数据接入

公开 JSON 随静态站点发布，无需 API Key。在线接入从 `manifest-lite.json` 开始，打开某个动作时读取它的 `detail`，用户点击播放时再加载对应动图。

| 文件 | 用途 |
| --- | --- |
| `manifest-lite.json` | 全部动作的轻量索引。包含稳定的 `id`、名称、检索词、肌群、器械、难度、来源名称、封面、可选 GIF 地址和详情路径。 |
| `exercise-details/<id>.json` | 单个动作的完整记录，包含中英文步骤、来源、训练参考、适用的热量估算参数和 GIF / WebP 元数据。 |
| `manifest.json` | 兼容现有接入的完整目录，包含所有动作详情，适合批量导入和离线使用。 |
| `activities.json` | 按项目和强度整理的 MET 记录，包含 `id`、`category`、`label`、`met`、来源编号 `code` 和链接 `source`。 |

这些文件使用 `schema_version: 1`。两个动作目录返回 `exercises` 数组，单个详情返回 `exercise` 对象，运动项目返回 `activities` 数组。解析 `detail`、`artwork`、`animation` 和 `animation_formats.*.path` 时统一使用目录文件的 URL 作基准。在线地址可从部署站点的「数据接入」复制。浏览器跨域访问需要托管端允许调用方的来源。

```js
async function readJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (data.schema_version !== 1) throw new Error("不支持的数据版本");
  return data;
}

// indexURL 取自站点页脚的「数据接入」。
const { exercises } = await readJSON(indexURL);
const entry = exercises.find(({ id }) => id === "glute-bridge");
const coverURL = entry?.artwork ? new URL(entry.artwork, indexURL) : null;

// 打开详情时调用，用完整动作记录渲染步骤或按需播放动图。
async function loadExerciseDetail(entry) {
  const { exercise } = await readJSON(new URL(entry.detail, indexURL));
  return exercise;
}
```

## 在其他项目按需加载素材

同一个 `id` 对应两种独立素材。`artwork` 是静态透明封面，用于列表、搜索结果和初次打开详情。`animation` 是可选的循环 GIF，用户点播放时再设置地址。`animation_formats` 提供各可用动图格式的 `path`、`bytes`、`width` 和 `height`。同一段动图有较小的 WebP 时，浏览器用 WebP 优先播放并保留 GIF 兼容途径。静态保持动作只有封面。

```js
// manifestURL 是目录的完整 URL。item 是已打开动作的完整记录，可通过轻量索引的 detail 获取。
function mountExercisePreview(container, item, manifestURL) {
  if (!item?.artwork) {
    container.replaceChildren();
    return;
  }

  const picture = document.createElement("picture");
  const image = document.createElement("img");
  image.alt = item.name;
  image.loading = "lazy";
  image.src = new URL(item.artwork, manifestURL).href;
  picture.append(image);
  container.replaceChildren(picture);

  if (!item.animation) return;

  const webp = item.animation_formats?.webp;
  const source = webp ? document.createElement("source") : null;
  if (source) source.type = "image/webp";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "播放动图";
  button.setAttribute("aria-pressed", "false");
  let playing = false;
  button.addEventListener("click", () => {
    playing = !playing;
    if (playing && source && webp) {
      source.srcset = new URL(webp.path, manifestURL).href;
      picture.prepend(source);
    } else {
      source?.remove();
    }
    image.loading = "eager";
    image.src = new URL(playing ? item.animation : item.artwork, manifestURL).href;
    button.textContent = playing ? "停止动图" : "播放动图";
    button.setAttribute("aria-pressed", String(playing));
  });
  container.append(button);
}
```

素材路径相对于 `manifest.json` 解析。跨域读取清单时，发布端需允许调用方的来源。站点构建将 GIF 长边缩至目标尺寸 400 px，WebP 尽可能保持原尺寸，长边最多 640 px。只有体积更小且保留帧数、帧时长、循环设置与透明通道的版本才会发布，编码结果按原文件内容缓存。

## 热量估算

每个图鉴动作与运动项目都提供基于成人标准 MET 的热量估算。跑步机可输入速度和坡度，固定式单车和划船机可输入平均功率。力量训练可按组数、次数、动作节奏和组间休息估算，也可输入实际动作时长。点击页眉「热量公式」可查看计算公式和功率对照表。完整记录用 `energy_profiles` 记录可选强度，用 `energy_estimation_basis` 标注估算依据，并为支持设备读数的动作提供 `energy_model`。[公式、所需输入与文献](docs/ENERGY.md)

## 训练参考

动作详情展示参考组数、次数、保持时长或有氧训练时长。能匹配公开计划的条目优先采用对应动作的数据。例如自重臀桥为 3 组，每组 12–15 次，悬垂翻举为 5 组，每组 3 次，划船机入门为 1–4 轮，每轮 3–5 分钟。[Workout Show 动作参考](https://workout.show/info/hip-bridge) · [Catalyst Athletics 举重计划](https://www.catalystathletics.com/olympic-weightlifting-training-program/73/Back-to-Basics/) · [Concept2 入门训练](https://www.concept2.com/blog/getting-started-try-these-workouts)

适用的常规力量动作、静态拉伸和爆发跳跃采用各自的通用指南。其余条目按训练计划安排。[美国心脏协会抗阻训练建议](https://professional.heart.org/en/science-news/resistance-exercise-training-in-individuals-with-and-without-cardiovascular-disease-2023-update%5Ctop-things-to-know) · [美国心脏协会静态拉伸指南](https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/flexibility-exercise-stretching/) · [NSCA 爆发跳跃指南](https://www.nsca.com/education/articles/kinetic-select/plyometric-exercises/)

构建脚本 `scripts/training-volume.mjs` 维护匹配规则。清单中的可选字段 `training_volume` 包含 `kind`、组数或轮次 `sets`、每组用量 `amount`、可选的单侧标记 `per_side` 及出处 `source`。`sets` 和 `amount` 采用 `[最小值, 最大值]` 格式。`reps` 按次，`hold` 和 `rounds` 按秒。`continuous: true` 表示单次有氧训练时长，`rest_seconds` 表示组间或轮间恢复时间。

## 一周训练计划

`plans/` 提供三日全身与三至六分化。目标包括增肌、减脂、塑形、家庭和力量训练，并配有入门、进阶、高手三个水平。网址记录目标、水平、分化和选中的训练日。当天课表汇总主要肌群，每个动作标注主练肌群及当天建议的组数、次数和组间休息。

这些是面向一般健康成年人的可调整示例。训练分化按时间和恢复能力选择。在训练量相近时，分化与全身训练可以获得相近的力量和肌肉增长。减脂模板将有氧和力量训练组合，课表中的有氧时长可作为起点。[ACSM 抗阻训练立场声明](https://pubmed.ncbi.nlm.nih.gov/41843416/) · [分化与全身训练的荟萃分析](https://pubmed.ncbi.nlm.nih.gov/38595233/) · [成人体力活动指南](https://health.gov/paguidelines/second-edition/pdf/Physical_Activity_Guidelines_2nd_edition.pdf#page=63)

从进阶路线查看其他阶段时，课表沿用当前分化、训练日和动作。路线示例采用渐进超负荷，先在同一重量下提高次数，稳定达到次数上限后再小幅加重。[ACSM 进阶训练模型](https://pubmed.ncbi.nlm.nih.gov/19204579/) · [加重与增加次数的对比研究](https://pubmed.ncbi.nlm.nih.gov/36199287/)

## 本地运行

使用 Node.js 22.14 或更高版本。前端使用 React、TypeScript、Vite、Tailwind CSS v4 和 shadcn/ui。Vite 的 Tailwind 插件从 `src/` 生成工具类。页面布局、响应式和交互状态写在 React 组件中，主题、断点和全局基础样式集中在 `src/index.css`。

```sh
npm ci
npm run dev
```

打开 [本地预览](http://127.0.0.1:4173)。`npm run build` 合并 Markdown 与本地资料快照，再由 Vite 把首页、训练分类 `muscles/`、动作列表 `catalog/` 和素材输出到 `dist/`。用 `npm run preview` 预览构建产物。分享 `catalog/?exercise=glute-bridge` 可打开动作弹窗，旧版 `?exercise=glute-bridge` 和 `exercise/?exercise=glute-bridge` 链接也可用。

```sh
npm run check
npm test
npm run test:e2e
```

首次运行端到端测试时，可用 `npx playwright install chromium` 安装浏览器。

## 文档

| 文档 | 内容 |
| --- | --- |
| [插画规范](docs/ARTWORK.md) | 人体、肌群高亮、构图、素材命名与审核 |
| [自重臀桥](sources/exercises/glute-bridge.md) | 动作档案样例，含动作说明、插画分镜与技术参考 |
| [杠铃前蹲](sources/exercises/front-squat.md) | 杠铃动作档案 |
| [站姿哑铃弯举](sources/exercises/dumbbell-curl.md) | 哑铃动作档案 |
| [插画与提示词](sources/artwork/previews/README.md) | 各批次的原创透明插画、循环 GIF 和生成提示词 |

## 条目写法

沿用 Recipe Art Catalog 的组织方式。根目录的 README 提供项目入口，`docs/` 存放维护说明，`sources/exercises/` 按动作存放 Markdown 正文。

新增条目时，用稳定的英文短横线名称作为文件名和动作标识。正文依次写基本信息、动作步骤、常见错误、插画和来源。变式改变支撑方式、器械或动作轨迹时，可单独建档。例如臀桥和单腿臀桥使用不同标识。

## 动作来源

- `sources/library/free-exercise-db.json` 保存 876 条公开文字记录和上游文件的 Git 对象摘要。原始字段包括动作名称、器械、肌群、类别、难度和英文步骤。站点构建时转换分类名称，并与项目撰写的中文动作档案合并。清单用可选字段 `difficulty` 保留来源难度，缺少来源分级时显示「未标注」。[Free Exercise DB](https://github.com/yuhonas/free-exercise-db) · [Unlicense](https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE.md)
- `sources/library/free-exercise-db.zh-CN.json` 保存与上游快照对应的简体中文机器译文。更新英文步骤时同步更新译文和 `blob_sha`。已有中文动作档案优先使用撰写的步骤。构建保留 `manifest.json` 的 `steps` 与 `steps_language`，用可选字段 `steps_translations` 提供另一种语言。
- `sources/library/references.json` 维护常见动作的中文名称、检索词和已匹配的 MuscleWiki、RepDB 动作页。`sources/library/website-references.json` 收录两站各 4 个额外变式的简短中文介绍与原站链接。[MuscleWiki](https://musclewiki.com/exercises) · [RepDB](https://exercise-dataset.com/)
- `sources/library/free-exercise-db.names.zh-CN.json` 按上游动作标识补充其余动作的简体中文主名称。图鉴、详情与清单优先显示中文，`english_name` 保留英文原名并支持检索。
- `sources/library/muscle-annotations.json` 按站内动作标识记录肌群研究依据。构建时将核对过的细分标注合入 `secondary_muscles`，供筛选和详情使用。
- 原创插画条目的主要肌群指画面中强调的部位，其他参与肌群列在辅助肌群。第三方动作图、视频和整包数据各自遵循上游许可。[Free Exercise DB 图片说明](https://github.com/wrkout/exercises.json/blob/master/CONTRIBUTING.md#exercise-images) · [MuscleWiki 条款](https://musclewiki.com/terms) · [RepDB 数据许可](https://github.com/RepDB/exercise-dataset/blob/main/LICENSE-DATA.md)
