# 岛处逛逛 · Island Kit

**把记忆里的地方，变成一座岛。**

给 Codex、Claude Code 等编程助手的 [Island Builder Skill](skills/island-builder/SKILL.md) 和离线建岛工具。选一栋你熟悉的楼，铺最后十几米路，留一个当地人才懂的细节。

![工具实际渲染的虚构示例，昼夜对照](examples/preview.webp)

## 复制一次给 AI

把下面的地点换成你想建的地方。需要能读取文件、运行命令的助手，查资料还需联网能力。

```text
请帮我把青岛火车站的入口做成一座岛。在新目录获取 https://github.com/Zilong0691/island-kit ，按 skills/island-builder/SKILL.md 执行。从公开资料查地点、外形、开放模型和贴图，记录证据及许可。用 tools/start.mjs 起稿，按证据改造，缺图先做示意并列 1–3 个补拍角度。多角度、日夜和窄屏检查后给我离线预览和 island-submission.json。带我回岛处逛逛申请接入，先让我看成品。未经我确认不上传、不公开、不付费，不代我声明授权。
```

## 自己运行

下载本仓库并解压。在根目录用 Node.js 22 或 24 运行，无需安装依赖。

```sh
node tools/start.mjs "星光大学" work 创意
```

打开 `work/first.html` 看日夜、走到门口、选封面并导出投稿包。第三个参数可换成「纪实」。命令只生成离线几何首稿与取材表，查证和改造由你或联网助手完成。

- 可选联网检索，运行 `node tools/references.mjs --public "red brick wall texture"`。仅将公开关键词发给 Openverse，列出待核实的出处与许可，不下载照片。隐私地点请跳过。遵守 [Openverse 使用条款](https://docs.openverse.org/terms_of_service.html)。
- [中文教程](README.zh-CN.md) · [实地取材与补拍](skills/island-builder/references/survey.md) · [制作、检查与接入](skills/island-builder/references/first-island.md)
- 一栋楼、1–4 层、一段直路、1–8 个细节。标准包不装外部模型、照片或脚本。整校、曲线道路、任意贴图、自由漫游需要独立开发。
- 受邀内测可在「建一座岛 → 已有作品」选择托管或独立部署。未连接收件服务时只能保存申请，收到回执后仍需人工审核。请勿在公开 Issue 提交私人资料。
- 欢迎在 Issues 提供可公开的最小复现、改进建议和虚构示例。工具开源，AI 用量及自行部署费用自理。

**Island Kit** is a local-first Agent Skill and dependency-free Node.js toolkit for small architectural dioramas. Turn a place name into a draft, document references, check views and export a submission or a read-only HTML page.

[许可范围](LICENSES.md) · [更新记录](CHANGELOG.md) · Zilong Zhao


## 要做整个校区？

先看[整校查重、模型授权与机位核验](skills/island-builder/references/campus.md)。运行 `node tools/campus.mjs plan "公开校名 校区" "简称"` 生成检索路径，`node tools/campus.mjs audit survey.json` 检查照片重复和机位缺口。工具离线运行，不抓取照片，不自动生成整校。现有投稿包仍只支持单地标。
