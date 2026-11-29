# Exercise Art Catalog 维护约定

这是可独立运行、构建和部署的运动插画项目。进入本仓库的新对话只以这里的代码和资料为基础，不要求访问其他应用仓库。

## 工程与交付

- 前端统一使用 React、TypeScript 和 Vite。UI 使用 shadcn/ui Nova（Radix 基础组件）和 Tailwind CSS，图标使用 Lucide，详情过渡使用 Motion，共享状态使用 Zustand。使用 `package-lock.json` 和 `npm ci` 固定依赖。
- 普通响应式布局使用 CSS Grid/Flex；需要用户调整分栏时统一 react-resizable-panels，需要拖拽排序时统一 dnd-kit。当前图鉴没有这两类交互，按需求引入，不为使用库增加功能。
- 保留纯静态部署、可直接发布 GitHub Pages 的 dist 输出及相对路径，不引入业务服务器或数据库。src/components/ui 放统一基础组件；业务组件放 src/components，数据逻辑放 src/lib，共享状态放 src/stores。
- 修改前阅读 [README](README.md) 和相关脚本。中文注释解释非直观逻辑。
- 公开目录 `manifest.json` 维持 `schema_version: 1`。保持现有动作 `id`、`?exercise=<id>` 详情入口和素材地址稳定。新增字段可兼容追加，破坏性变更须定义新版本并附迁移说明。
- `npm run dev` 启动 Vite 开发服务，`npm run preview` 预览生产产物。提交前运行 `npm run build`、`npm test` 和 `npm run check`。页面变更运行 `npm run test:e2e`，验证桌面和手机上的搜索、筛选、详情、下载、错误恢复、键盘操作及仓库子目录部署。
- 推送、创建远程仓库和部署按维护者的指示执行。Sites 静态部署读取 `.openai/hosting.json` 指定的 `dist/`。
- `npm run build:data` 在 `.generated/public/` 生成目录数据和站点素材，`npm run build` 完成类型检查及 Vite 打包后输出 `dist/`。前端和数据修改落在各自的源码目录。

## 素材、来源

- Free Exercise DB 是批量动作文字资料的主要来源。`sources/library/free-exercise-db.json` 保存动作标识、器械、肌群、类别、英文步骤、上游文件的 Git 对象摘要与许可。更新快照前核对增删和变式，保留已有站内标识。[Free Exercise DB 仓库](https://github.com/yuhonas/free-exercise-db) · [文字数据许可](https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE.md)
- MuscleWiki 与 RepDB 用于核对动作名称、握法、器械、姿势和肌群。`sources/library/references.json` 保存匹配的动作页、中文名称和检索词，`sources/library/website-references.json` 保存两站补充变式的中文简介与原站链接。条目保留对应动作页，动作形式有差异时按实际变式分别记录。项目撰写的中文动作档案维护在 `sources/exercises/`。[MuscleWiki 动作库](https://musclewiki.com/exercises) · [RepDB 动作库](https://exercise-dataset.com/)
- 图鉴插画和动图使用内置 ImageGen 独立绘制，以灰白哑光 3D 人体、深灰短裤及橙色目标肌群高亮为统一风格。三个网站的图片和视频留在原站供查阅。文字数据、照片、插画和视频依各自许可使用。[插画规范](docs/ARTWORK.md) · [上游照片说明](https://github.com/wrkout/exercises.json/blob/master/CONTRIBUTING.md#exercise-images) · [MuscleWiki 条款](https://musclewiki.com/terms) · [RepDB 数据许可](https://github.com/RepDB/exercise-dataset/blob/main/LICENSE-DATA.md)
- 项目素材使用稳定动作标识命名，封面保存为 `sources/artwork/previews/<id>-cover.png`，循环动图保存为 `sources/artwork/previews/<id>-loop.gif`，生成提示词记录在 [插画与生成提示词](sources/artwork/previews/README.md)。开始下一批前查阅已有素材和提示词，使用已有的合格成果。
- 每个动态动作交付一张静态封面和一段循环动图。列表与详情初次展示只加载 `artwork`。在用户主动播放后才设置 GIF 或 WebP 地址，保持 [其他项目的接入方式](README.md#在其他项目按需加载素材) 可用。
- 动作插画按批制作。动态动作核对关键姿势、支撑点、器械轨迹和循环顺序，静态动作核对保持姿势。检查全尺寸和缩略图的透明背景与肌群标示。用 `npm run artwork:queue` 查看下一批待办，队列读取构建生成的动作清单，统计封面和动图。
