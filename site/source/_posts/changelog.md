---
title: 更新日志与升级指南
date: 2026-12-27 10:00:00
categories: 维护与版本
tags: [更新日志, 升级, Submodule]
description: AsterXu Theme 近期重要变更记录、Git Submodule 升级与回退步骤，以及本地独立安装验收命令。
---

本页汇总主题仓库近期关键变更，并提供基于 Git Submodule 的常规升级与回退步骤。完整提交历史请查看 [GitHub 仓库](https://github.com/aster-xu-lab/hexo-theme-asterxu/commits/main)。

## 近期变更亮点

### 主题站自举与首页标题可配置

- 新增同仓 `site/` 文档与示例站以及 GitHub Pages 自动部署工作流。
- `index.ejs` 的分区标题支持通过 `home.yml` 中的 `projects_title`、`recent_title`、`recent_subtitle`、`featured_title` 按需覆写（保留默认文案，向后兼容）。
- 修复 `featured` 在非根路径（如 `/hexo-theme-asterxu/`）下匹配文章路径时未经过 `url_for()` 的问题。

### 自动深色模式实时跟随系统

- `color-schema.js` 在 `auto` 模式下实时监听系统 `prefers-color-scheme` 变化并同步切换配色（`d40d777`）。

### 首页项目卡片与排版细节

- 首页项目卡子文章列表改为等宽序码 + 无常驻下划线标题 + 右侧箭头（`6862b55`）。

### 路由与配置解耦

- 首页与 `404.ejs` 读取 `config.archive_dir` 而非硬编码 `/archives/`，`head.ejs` 在 `category.enable === false` 时跳过面包屑分类项（`0d7ecc7`）。
- `series.yml` 支持可选的 `color`（`c1`–`c6`）字段覆写单系列配色（`5866cde`）。
- `ax-tokens.styl` 将状态语义色、代码语法高亮色与系列色彻底解耦，并调整 `c4` 为靛蓝色（`c2b0863`）。

## Submodule 升级与回退

### 常规升级

```sh
git -C themes/asterxu fetch origin --tags
git -C themes/asterxu switch --detach origin/main
git diff --submodule=log -- themes/asterxu
npx hexo clean && npx hexo generate --bail --force
```

验证页面与检索结果正常后，在你的博客仓库提交新的 submodule 指针：

```sh
git add -- themes/asterxu
git commit -m "chore(theme): bump asterxu theme"
```

### 快速回退

```sh
git log --oneline -- themes/asterxu
git ls-tree <commit> themes/asterxu
git -C themes/asterxu switch --detach <previous-sha>
npx hexo clean && npx hexo generate --bail --force
```

## 本地验收命令

在 `hexo-theme-asterxu` 仓库根目录可执行两套自动化验收：

```sh
# 1. 验证最小干净安装（根路径 / 与子路径 /notes/）
npm ci --prefix example
node test/installation.cjs

# 2. 验证文档与示例站（子路径 /hexo-theme-asterxu/ 与全站链接/锚点）
npm ci --prefix site
node test/site.cjs
```
