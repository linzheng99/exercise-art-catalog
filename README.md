# Exercise Art Catalog

一个运动动作图鉴，收录训练肌群、器械和动作参考。原创图使用灰白 3D 人体，并用橙色标出重点训练部位。

官网收录 884 条动作资料，其中 9 条有原创插画，自重臀桥另有可播放和下载的 GIF。

## 图鉴内容

- **查找动作**　按动作名称、肌群、器械或来源搜索和筛选，资料列表分页显示。
- **查看动作**　有插画的条目提供中文步骤和常见错误。Free Exercise DB 批量条目提供来源的英文步骤，其他来源的精选条目可从详情打开原站演示。
- **复用插画**　可下载透明 PNG。目录提供 JSON，其中的插画与动图路径相对于目录文件解析。

## 本地运行

构建使用 Node.js，本地预览使用 Python 3。

```sh
npm run dev
```

打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。运行 `npm run build` 会合并 Markdown 与本地资料快照，并将网站和素材输出到 `dist/`。分享入口形如 `?exercise=glute-bridge`。

## 文档

| 文档 | 内容 |
| --- | --- |
| [插画规范](docs/ARTWORK.md) | 人体、肌群高亮、构图、素材命名与审核 |
| [自重臀桥](sources/exercises/glute-bridge.md) | 动作档案样例，含动作说明、插画分镜与技术参考 |
| [杠铃前蹲](sources/exercises/front-squat.md) | 杠铃动作档案 |
| [站姿哑铃弯举](sources/exercises/dumbbell-curl.md) | 哑铃动作档案 |
| [插画与提示词](sources/artwork/previews/README.md) | 原创透明插画、臀桥循环 GIF 和生成提示词 |

## 条目写法

沿用 Recipe Art Catalog 的组织方式。根目录的 README 提供项目入口，`docs/` 存放维护说明，`sources/exercises/` 按动作存放 Markdown 正文。

新增条目时，用稳定的英文短横线名称作为文件名和动作标识。正文依次写基本信息、动作步骤、常见错误、插画和来源。变式改变支撑方式、器械或动作轨迹时，可单独建档。例如臀桥和单腿臀桥使用不同标识。

## 动作来源

- `sources/library/free-exercise-db.json` 保存 876 条公开文字记录和上游文件的 Git 对象摘要。原始字段包括动作名称、器械、肌群、类别、难度和英文步骤，站点构建时转换分类名称，并与 9 个原创条目合并。[Free Exercise DB](https://github.com/yuhonas/free-exercise-db) · [Unlicense](https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE.md)
- `sources/library/references.json` 维护常见动作的中文名称、检索词和已匹配的 MuscleWiki、RepDB 动作页。`sources/library/website-references.json` 收录两站各 4 个额外变式的简短中文介绍与原站链接。[MuscleWiki](https://musclewiki.com/exercises) · [RepDB](https://exercise-dataset.com/)
- 原创插画条目的主要肌群指画面中强调的部位，其他参与肌群列在辅助肌群。第三方动作图、视频和整包数据各自遵循上游许可。[Free Exercise DB 图片说明](https://github.com/wrkout/exercises.json/blob/master/CONTRIBUTING.md#exercise-images) · [MuscleWiki 条款](https://musclewiki.com/terms) · [RepDB 数据许可](https://github.com/RepDB/exercise-dataset/blob/main/LICENSE-DATA.md)
