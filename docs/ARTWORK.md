# 动作插画规范

## 视觉风格

以参考截图中的人物表现为方向。使用灰白、无明显五官的 3D 人体模型，搭配深灰训练短裤和中性灰器械。表面采用哑光材质和柔和照明，保留肌肉轮廓、关节结构和器械握持位置的可读性。

橙色用于标示条目指定的主要肌群，沿可见的肌肉形状着色。橙色表示训练重点。同一动作的各姿势使用相同的肌群标记。辅助肌群可在文字说明中补充。

独立原稿使用透明背景，主体不带网页卡片、标题、文字或边框。网页深色底由展示层提供。地面动作可以用接触阴影交代支撑面。

## 姿势与构图

- 每个动态动作至少设计一个起始姿势和一个关键姿势。可用可辨识的关键姿势作为目录封面。静态动作可以只用一张代表姿势。
- 优先选能看清动作变化的机位。臀桥适合侧视，动作涉及左右对称或膝盖外推时可考虑正视或斜前视。根据实际动作决定机位。
- 同一动作的多帧沿用同一个人物、器械、机位、相对比例与地面基线。各帧都保留关键关节、接触点及器械的完整运动空间。
- 审核姿势时同时看动作正文和技术参考。检查重心、支撑点、器械握法和关节位置，再在目录缩略尺寸下检查轮廓与橙色标记是否清楚。

## 文件与来源

动态动作交付一张透明静态封面和一段透明循环动图，文件名分别为 `<id>-cover.png` 和 `<id>-loop.gif`。静态保持动作交付封面。封面可选用一张有辨识度的关键帧。列表和详情默认加载 `artwork` 静态封面，交互触发后再从 `animation_formats` 选择动图格式。

每个条目的「插画」记录分镜和素材状态，有图后附上文件路径。使用外部图时，记录作者、原始链接、对应许可与改动。动作技术参考链接放在「来源」下。参考截图用于定义项目的配色、材质和表现方式。

## 分批绘制

队列按站内动作标识组织，每批最多 8 条。下面两个命令分别查看下一批待办和指定批次的机器可读记录。

```sh
npm run artwork:queue
npm run --silent artwork:queue -- --batch=1 --json
```

按顺序逐个核对原站的动作变式和训练重点，绘制透明封面。有动态阶段的动作可用多格关键帧生成循环，维持固定的机位和支撑点。等长保持可用单张插画，拉伸条目按动作说明判断是否需要动图。

macOS 上可将规则网格中的透明关键帧编码为 PNG 封面和循环 GIF。参数依次为原图、输出前缀、列数、行数和从 0 开始的封面帧编号。默认往返播放。跳跃和绕环等需要按时间顺序播放的动作，先在网格中排好完整周期，再在最后加上 `--forward`。先输出到审核目录，确认完整播放和边缘后再保存到 `sources/artwork/previews/`，网站按现有动作标识读取素材。

```sh
swift scripts/render-artwork.swift sheet.png /tmp/exercise-preview 3 2 5
```

站点构建会从 `sources/artwork/previews/` 的原始 GIF 生成适合网页加载的动图。压缩结果缓存在 `.generated/animation-cache/`，发布文件的体积与画布尺寸可从 `manifest.json` 的 `animation_formats` 查询。压缩 GIF 延用原有文件名，WebP 体积更小时也会发布。

## 训练分类入口插画

拉伸和有氧封面采用首页的复古彩色运动海报风，由内置 ImageGen 分别绘制，发布为 480 × 320 的透明静态 WebP。

### 拉伸

[training-stretching.webp](../public/illustrations/training-stretching.webp)

> Use case: stylized-concept. New transparent landscape 3:2 website training-category cutout illustration of a single athletic woman doing a seated single-leg hamstring stretch, extended leg directed to the right, other leg folded, both hands reaching to the shin with a gentle forward hinge. Match the Exercise Art home hero art direction: vintage colorful 2D fitness screen-print poster, warm apricot-orange skin shaded in angular blocks, vivid cobalt athletic top with a pale trim, acid chartreuse shorts, pale ivory trainers, deep plum high ponytail, very abstract face with a simple short closed eyelid, a warm coral cheek circle and subtle smile. Confident graphic contours, very subtle printed grain. Show the whole recognisable posed figure including both shoes and head, centered, roomy margins, with strongest shapes readable in a 150-pixel-high card. Put it on genuine transparent alpha throughout the entire background. One cutout only, with no poster background, scenery, ground plane, glow, color blobs, text, logos, frame or watermark.

### 有氧

[training-cardio.webp](../public/illustrations/training-cardio.webp)

> Use case: stylized-concept. New transparent landscape 3:2 website training-category cutout illustration of a single athletic woman jogging toward the right, caught in a compact diagonal running stride, elbows bent and opposite arm and leg leading, flowing hair and full arms and both shoes in frame. Match the Exercise Art home hero art direction: vintage colorful 2D fitness screen-print poster, warm apricot-orange skin shaded in angular blocks, vivid cobalt athletic top with pale trim, acid chartreuse shorts, pale ivory trainers, deep plum high ponytail trailing behind, very abstract face with one short dark eyelid, a warm coral cheek circle and subtle smile. Confident graphic contours, very subtle printed grain. Center the full figure with roomy margins, keep the silhouette legible in a 150-pixel-high card. Put it on genuine transparent alpha throughout the entire background. One cutout only, without a poster background, scenery, ground plane, glow, color blobs, text, logos, frame or watermark.
