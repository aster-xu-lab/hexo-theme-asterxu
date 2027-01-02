---
title: 配置参考与数据扩展
date: 2026-12-30 10:00:00
categories: 使用指南
tags: [配置, home.yml, 搜索]
description: AsterXu Theme 的 _config.asterxu.yml 核心配置说明，以及首页 home.yml 和系列 series.yml 数据扩展契约。
---

AsterXu Theme 默认开箱即用，所有站点级覆盖统一写入站点根目录的 `_config.asterxu.yml`。本文按模块列出常用配置项与可选的数据扩展文件。

## 覆写机制

构建前，主题的 `merge-configs` 事件会将站点根目录的 `_config.asterxu.yml` 合并到 `themes/asterxu/_config.yml` 之上。只需要填写与默认值不同的字段即可，无需复制整份默认配置。

## 全局与自定义资源

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `favicon` | `/img/asterxu/favicon.svg` | 浏览器标签页图标 |
| `apple_touch_icon` | `/img/asterxu/apple-touch-icon.png` | Apple Touch 图标 |
| `open_graph.default_image` | `/img/asterxu/og-default.jpg` | 默认 Open Graph 分享图 |
| `tab_title_separator` | `" - "` | 标题分隔符 |
| `canonical.enable` | `false` | 输出 `<link rel="canonical">`，开启前需在 `_config.yml` 配置 `url` |
| `custom_css` | 空 | 相对 `source/` 的样式路径列表，如 `["/css/custom.css"]` |
| `custom_js` | 空 | 相对 `source/` 的脚本路径列表 |
| `custom_head` | 空 | 注入到 `<head>` 末尾的原始 HTML（如站点验证 meta） |

## 导航栏与内置图标

`navbar.menu` 控制顶部导航栏与移动端栅格菜单。主题使用内置描边 SVG 图标，无需引入外部 iconfont 或字体库。

```yaml
navbar:
  blog_title: "AsterXu Theme"
  github: https://github.com/aster-xu-lab/hexo-theme-asterxu
  menu:
    - { key: "home", link: "/", icon: "home" }
    - { key: "archive", name: "文档", link: "/docs/", icon: "archive" }
    - { key: "示例", name: "示例", link: "/kitchen-sink/", icon: "series" }
    - { key: "tag", link: "/tags/", icon: "tag" }
    - { key: "about", link: "/about/", icon: "user" }
```

内置图标键包括：`home`、`archive`、`category`、`tag`、`series`、`skill`、`user`。未指定 `name` 时，主题会通过 `key` 查找 `languages/*.yml` 中的文案；不存在映射则直接显示 `key` 本身。

{% note info %}
归档链接无需硬编码 `/archives/`：首页「全部文章」与 `404.ejs` 均会读取 Hexo `_config.yml` 中的 `archive_dir`（本站即设置为 `docs`）。
{% endnote %}

## 本地搜索

搜索基于纯文本 XML 索引与客户端转义渲染，支持快捷键 `Ctrl+K` / `⌘+K` 唤起弹窗和键盘上下方向键选择结果。

```yaml
search:
  enable: true
  path: /local-search.xml
  generate_path: /local-search.xml
  field: all        # post | page | all
  content: true
  hot_keywords:
    - 快速开始
    - 配置
    - 设计 Token
```

- `field` 支持 `post`（仅文章）、`page`（仅独立页）和 `all`（全部）。
- `hot_keywords` 可选；配置后搜索框为空时展示可点击热词。
- 若某篇文章或页面不想被检索，可在其 front matter 中设置 `indexing: false`。

## 深色模式

```yaml
dark_mode:
  enable: true
  default: auto     # auto | light | dark
```

- `auto`：优先遵循系统 `prefers-color-scheme`，并实时响应系统明暗变化；浏览器不支持媒体查询时按本地时间 18:00–06:00 切换为深色。
- `light` / `dark`：固定默认模式，访客手动切换后会持久化到浏览器本地存储。

## 文章页与归档控制

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `code.copy_btn` | `true` | 代码块复制按钮 |
| `code.highlight.line_number` | `true` | 代码块行号 |
| `code.highlight.lib` | `highlightjs` | 支持 `highlightjs` 与 `prismjs` |
| `post.meta.wordcount.enable` | `true` | 字数统计 |
| `post.meta.min2read.enable` | `true` | 预计阅读时长 |
| `post.meta.category.enable` | `true` | 文章底部是否显示分类入口 |
| `post.toc.enable` | `true` | 右侧粘性 TOC 与移动端折叠 TOC |
| `post.toc.expand_all` | `true` | 默认展开全部目录层级 |
| `post.prev_next.enable` | `true` | 文章底部上一篇/下一篇卡片 |
| `post.copyright.enable` | `true` | 文章底部版权声明 |
| `post.mermaid.enable` | `true` | 配合 `mermaid.specific: true` 按页启用 Mermaid |

在站点 `_config.yml` 中配置 `archive_dir: docs` 且关闭 `yearly` / `monthly` / `daily` 即可仅生成单个归档列表页。

## 首页 `home.yml` 数据契约

主题首页会自动读取 `source/_data/home.yml`（未创建时回退到站点标题、简介和最近文章）。支持的字段如下：

```yaml
hero:
  eyebrow: "Hexo 8 轻量主题"
  title: "AsterXu Theme"
  lead: "一句话定位文案"
  links:
    - label: "快速开始"
      path: "/quick-start/"
      accent: true
    - label: "GitHub"
      path: "https://github.com/aster-xu-lab/hexo-theme-asterxu"
      external: true

projects_title: "核心文档与示例"
projects:
  - name: "快速开始与安装"
    tag: "Quick Start"
    summary: "卡片摘要"
    path: "/quick-start/"
    cta: "阅读指南 →"
    secondary_cta:
      label: "更新日志"
      path: "/changelog/"
    reads:
      - title: "环境要求"
        path: "/quick-start/#环境要求"

recent_limit: 6
recent_title: "全部文档与示例"
recent_subtitle: "自定义副标题"

featured_title: "精选作品"
featured:
  - path: "/quick-start/"
    pitch: "简短推荐理由"
    series: "使用指南"

series_path: "/series/"

about:
  paragraphs:
    - "可选的底部简介段落。"
  link:
    path: "/about/"
    label: "了解更多 →"
```

所有区块标题（`projects_title`、`recent_title`、`recent_subtitle`、`featured_title`）均为可选字段，未配置时保留主题默认文案，确保对既有站点完全向后兼容。

## 系列 `series.yml` 扩展契约

如果站点自行提供了系列生成器，可在 `source/_data/series.yml` 中定义 `groups` 和 `series`，并通过 `home.series_path` 指定系列总览入口：

- `groups[].home_note`：首页三栏主题卡的简要说明；设置 `home: false` 可将该组隐藏出首页主栅格。
- `series[].color`：可选指定 `c1`–`c6`（对应 `--ax-c1` 到 `--ax-c6`），未配置时按顺序自动轮转。
- 文章回链：如果站点注册了 `series_for_post(post.path)` helper，返回 `{ seriesId, seriesTitle, groupName, index, total, posts, prev, next }`，文章页会自动展示系列归属、折叠目录以及系列内上一篇/下一篇。
