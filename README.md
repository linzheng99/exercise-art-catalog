# Exercise Art Catalog

一个中文运动动作图鉴。每个动作收录中英文名称、训练肌群、所需器械和动作步骤，并配套灰白 3D 人体插画，用橙色标出主要训练部位。

官网收录 9 个动作，包含俯卧撑、自重深蹲、前臂平板支撑、哑铃划船与侧平举、器械下拉等。自重臀桥提供可播放和下载的 GIF。

## 图鉴内容

- **查找动作**　按动作名称、肌群、器械或动作类型查找，例如自重、哑铃、髋伸和深蹲。
- **查看动作**　封面选取一个有代表性的姿势，详情说明主要和辅助肌群、操作步骤、常见错误和参考来源。
- **复用插画**　可下载透明 PNG。目录提供 JSON，其中的插画与动图路径相对于目录文件解析。

## 本地运行

构建使用 Node.js，本地预览使用 Python 3。

```sh
npm run dev
```

打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。运行 `npm run build` 会从 Markdown 生成公开目录，并将网站和素材输出到 `dist/`。分享入口形如 `?exercise=glute-bridge`。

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

交叉核对时用 Free Exercise DB 的公开条目匹配动作变式、器械和肌群，用 MuscleWiki 和 RepDB 的对应动作页核对姿势和术语，以自己的文字编写中文说明。详情中主要肌群是插画强调的部位，其他参与肌群列在辅助肌群。原始数据和素材各自适用来源许可，站内插画为项目独立生成。[Free Exercise DB](https://github.com/yuhonas/free-exercise-db) · [MuscleWiki](https://musclewiki.com/exercises) · [RepDB](https://exercise-dataset.com/)
