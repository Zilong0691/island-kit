# 从书屋到你熟悉的那栋楼

下载 ZIP，解压，在解压后的目录打开终端。输入 `node -v`，建议使用 Node.js 22 或 24，实测环境为 24。没有 Node 时从 [Node.js](https://nodejs.org/) 获取。无需安装 npm 包。以下每条命令从工具包根目录运行，目标文件和目录请用新名字。

## 一句话起步

直接[复制给助手](README.md)，或运行 `node tools/start.mjs "老街邮局" work 纪实`。打开 work/first.html，真实场景须根据可核实的资料修订 work/draft。示例默认两层，hall.floors 可选 1–4 层，每层至少 2.4 米，不填按一层兼容。位置偏离、年代冲突、入口遮挡应先修正。E08 表示层数与高度不相符。

## 第一轮，先看再改

```sh
node tools/validate-island.mjs examples/starter-island my-island
node tools/preview-island.mjs my-island first.html
```

双击 first.html。点「沿路走」几次到门口，点「返回」。把楼名改为「海风阅览室」，屋顶选退台，开间改为 7。点「保存场景草稿」，把下载的文件改名为 scene.json，只替换 my-island 里面的同名文件。重新运行下面的命令，打开 second.html，确认新楼名、屋顶和窗列。分别从正面和侧面点「留影」。预览内嵌当时的数据，刷新旧文件不会自动读新稿。

```sh
node tools/preview-island.mjs my-island second.html
```

准备接入岛处逛逛时，请看[共用交互与验收清单](skills/island-builder/references/interaction.md)。

## 换成当地资料

先读[小红书和抖音找机位](skills/island-builder/references/survey.md)。命令最后五个词按学校、楼名、校区、简称、年份替换，含空格的词加双引号。第一条会新建 fieldwork.json，随后在文本编辑器里按指导页补入观察结果。第二条可反复运行，查看缺少的角度。fieldwork 离线生成检索词，交给联网助手或自行查找。可选的 references 命令只访问 Openverse，需自行核实每一条来源。若网络依赖系统代理，支持该功能的 Node 24 可用 node --use-env-proxy --use-system-ca tools/references.mjs --public 加公开关键词。

```sh
node tools/fieldwork.mjs 潮汐学院 书屋 北岸 潮院 2025
node tools/fieldwork.mjs 潮汐学院 书屋 北岸 潮院 2025 fieldwork.json
```

用纯文本编辑器打开 my-island。保留英文键名、双引号和逗号。可以只换一个物件。示例中将 details 的第一项 x 从 -5 改为 -7，树会往左移两米。若改为塔，在 manifest 的同一 id 上将 kind 改成 tower，并更新该项来源。每次改动生成不同文件名的预览。

|文件|改什么|
|---|---|
|manifest.json|改 title、submissionId 和目标的两个英文短名。首稿 baseRevision 为 null。编号小写字母开头，只用小写字母、数字与短横线。|
|scene.json|门外为原点。路沿正 Z 轴，spawn 不超过 length。房屋宽高深以米计，roof 可选 flat、gable、step。细节可选 tree、tower、bench。门口保留通道，树和椅子不重合。|
|credits.json|逐项按 creditId 对应 id。保留样例署名，改过的项 modified 设为 true，在 attribution 标明改编者和修改。自制部分填写实际作者、来源、依据、署名和用途。缺证据就移除该项或换成原创。|

## 导出、退修与再次交付

```sh
node tools/validate-island.mjs my-island draft1
node tools/validate-island.mjs draft1 revision
```

在 revision 中只改收到意见的字段。假如上一版编号是 tide-v1，将 baseRevision 改成 "tide-v1"，submissionId 改为 "tide-v2"。更新署名，随后执行

```sh
node tools/diff.mjs draft1 revision
node tools/validate-island.mjs revision draft2 tide-v1
node tools/preview-island.mjs draft2 review.html
```

打开校验后的 review.html，选一个角度，点「导出投稿包」。把 island-submission.json 导入岛处逛逛的「建一座岛 → 已有作品 → 平台托管」，它会带入封面、岛名和简介。也可以选择三个 JSON 文件并单独上传封面。补全署名与联系方式，亲自确认权利后提交。只显示保存申请文件时，申请仍在你的设备上。截图和[说明](templates/submission.md)另存，私人来源表不打包。

独立部署由你维护。每一项素材都已确认允许展示且无待核实项后，运行 `node tools/public-preview.mjs revision "公开署名" index.html` 生成只读页面。先本地打开，核对文字、署名和许可，确认后可将这一个文件放到你授权使用的静态站点。不要上传工作目录或 first.html。用手机打开正式链接，确认可访问，再在「独立部署」提供无查询参数的 HTTPS 网址和封面。工具不会替你开通服务、收集账号、发布或签署授权。

每文件最多 32 KiB，合计最多 96 KiB，限一栋楼、一条路和 1 至 8 个细节。场景数据内不收图片、模型、脚本或压缩文件。校验通过只说明结构和基本通道有效。仍需人工确认地标、审核用语、检查遮挡、核实许可并在手机上测试。

[规范](schema/island.schema.json)描述以三个文件名为键、解析结果为值的对象，引用、匹配关系与通道由工具额外检查。E01 检查文件数量和名字，E02 检查编码与大小，E03 查具体字段，E04 重新对照父版，E05 和 E06 核对编号与来源，E07 留出入口。EEXIST 表示输出已存在，请改新名。工具只用于个人可信草稿。独立预览使用简化投影和固定直路，未提供自由行走、真实光照或完整游戏功能。

## 可选的公告栏审阅表

按[牌位与公益说明](skills/island-builder/references/boards.md)试放。运行 `node tools/check-boards.mjs templates/boards.json` 检查样例。审阅表放在三文件稿件之外，不直接发布。


## 要做整个校区？

先看[整校查重、模型授权与机位核验](skills/island-builder/references/campus.md)。运行 `node tools/campus.mjs plan "公开校名 校区" "简称"` 生成检索路径，`node tools/campus.mjs audit survey.json` 检查照片重复和机位缺口。工具离线运行，不抓取照片，不自动生成整校。现有投稿包仍只支持单地标。
