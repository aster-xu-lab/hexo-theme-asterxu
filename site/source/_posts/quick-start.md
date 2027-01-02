---
title: 快速开始与安装
date: 2026-12-31 10:00:00
categories: 使用指南
tags: [安装, Hexo 8, GitHub Pages]
description: 从环境要求、安装启用、独立配置覆盖到 GitHub Pages 根路径与子路径部署的 AsterXu Theme 快速开始指南。
---

AsterXu Theme 是一个面向技术长文阅读的轻量 Hexo 8 主题，内置纯文本本地搜索、深浅色模式与响应式文章目录。本文介绍如何在新建或已有 Hexo 站点中安装主题并部署到 GitHub Pages。

## 环境要求

独立安装验收使用 Hexo 8 与 Node.js 26；`package.json` 声明的最低 Node.js 版本为 `>=20.19.0`。

| 依赖 | 作用 | 说明 |
| --- | --- | --- |
| `hexo` (`^8.0.0`) | 静态站点生成器 | 主题核心兼容基线 |
| `hexo-renderer-ejs` (`^2.0.0`) | 模板渲染器 | 渲染主题 `layout/*.ejs` |
| `hexo-renderer-stylus` (`^3.0.0`) | 样式渲染器 | 编译 `ax-tokens.styl` 与 `asterxu.styl` |
| `hexo-renderer-marked` | Markdown 渲染器 | 解析文章正文与标题锚点 |
| `hexo-generator-archive` / `index` / `tag` / `category` | 标准生成器 | 按站点需要启用 |

## 安装与启用

### 方式一：Git Clone（快速体验）

在已经可以构建的 Hexo 8 站点根目录执行：

```sh
git clone https://github.com/aster-xu-lab/hexo-theme-asterxu.git themes/asterxu
```

### 方式二：Git Submodule（推荐长期维护）

使用 submodule 可以把主题锁定在某个已验证的提交 SHA，便于 CI 复现与版本回退：

```sh
git submodule add https://github.com/aster-xu-lab/hexo-theme-asterxu.git themes/asterxu
git submodule update --init --recursive
```

### 启用主题

在站点根目录的 `_config.yml` 中将主题切换为 `asterxu`：

```yaml
theme: asterxu
```

首次从其他主题切换时，建议先清理生成物与缓存，再启动构建或本地预览：

```sh
npx hexo clean
npx hexo generate
npx hexo server
```

## 独立配置覆盖

不要直接修改 `themes/asterxu/_config.yml`。将你的覆盖项写在站点根目录的 `_config.asterxu.yml` 中，升级主题时不会产生配置冲突：

```yaml
navbar:
  blog_title: "My Notebook"
  github: https://github.com/your-name
  menu:
    - { key: "home", link: "/", icon: "home" }
    - { key: "archive", link: "/archives/", icon: "archive" }
    - { key: "tag", link: "/tags/", icon: "tag" }
    - { key: "about", link: "/about/", icon: "user" }

dark_mode:
  enable: true
  default: auto
```

更多字段说明见 [配置参考与数据扩展](../configuration/)。

## 创建关于页与基础页面

需要关于页时，创建 `source/about/index.md` 并指定 `layout: about`：

```yaml
---
title: 关于
layout: about
lead: 一句话介绍你的站点或作者定位
---

在这里撰写正文内容。
```

`about.ejs` 已内置 `.markdown-body` 容器，不需要再手动包裹。普通自定义页面（`layout: page`）则不会自动包裹，需要在正文外手动加上 `<div class="markdown-body">`。

## GitHub Pages 部署

### 1. 区分根路径与项目子路径

- **User Pages**（`https://<user>.github.io/`）：`_config.yml` 中保持 `root: /`。
- **Project Pages**（`https://<user>.github.io/<repo>/`）：必须正确配置 `url` 与 `root`，例如：

```yaml
url: https://aster-xu-lab.github.io/hexo-theme-asterxu
root: /hexo-theme-asterxu/
```

主题的静态资源、导航链接与本地搜索索引路径均通过 `url_for()` 和 `CONFIG.root` 拼接，支持部署在任意子路径下。

### 2. 使用 GitHub Actions 部署

在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**，然后添加工作流：

```yaml
permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          submodules: recursive
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - run: npm ci
      - run: npx hexo generate --bail --force
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: public

  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

## 常见问题

### 切换主题后样式或搜索索引没有刷新

执行 `npx hexo clean && npx hexo generate --bail --force`。Hexo 缓存（`db.json`）在切换主题或修改模板后可能保留旧片段。

### 本地搜索点击后提示加载失败

检查以下三项：

1. `_config.asterxu.yml` 中 `search.enable` 为 `true`，且 `search.path` 与 `search.generate_path` 一致（默认均为 `/local-search.xml`）。
2. 构建产物 `public/local-search.xml` 已存在。
3. 若部署在子路径，确认 `_config.yml` 中的 `root` 以 `/` 开头和结尾。

### 如何在不新建独立站的情况下关闭分类页

若不希望站点生成分类导航和面包屑分类节点，在 `_config.asterxu.yml` 中设置 `category.enable: false`，并从 `navbar.menu` 中移除 `/categories/` 即可；主题的 JSON-LD `BreadcrumbList` 会自动跳过分类层级。
