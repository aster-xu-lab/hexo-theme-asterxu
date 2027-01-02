---
title: 设计系统与样式定制
date: 2026-12-28 10:00:00
categories: 进阶定制
tags: [设计Token, CSS, 定制]
description: AsterXu Theme 的视觉基线、ax-tokens.styl 语义变量速查，以及通过 custom_css 无侵入覆写与扩展独立页的做法。
---

AsterXu Theme 将所有核心色彩、圆角、字体与动效变量集中在 `source/css/_pages/ax-tokens.styl`。需要微调配色或排版时，建议在站点侧通过 `custom_css` 覆写 CSS 变量，而不是直接修改主题源码。

## 设计基线

- **主调**：天蓝（`#1B61C9` / 深色 `#5AA2FF`）搭配纯白与深石板底色，保持高对比度与克制装饰。
- **两档圆角**：胶囊圆角 `--ax-radius-chip: 999px`，卡片与输入框圆角 `--ax-radius-card: 10px`。
- **内容宽度阶梯**：主容器 `1180px`、列表 `880px`、文档与系列 `820px`、文章正文 `720px`、目录侧栏 `232px`。
- **固定顶栏**：高度 `68px`，文章页与独立页已预留顶部让位，避免眉标被遮挡。
- **职责分离**：状态语义色、代码语法高亮色与系列分类色彼此独立，互不借用。

## `ax-tokens.styl` 语义变量速查

### 面、字、线与主色

| 变量 | 浅色值 | 深色值 | 用途 |
| --- | --- | --- | --- |
| `--ax-bg` | `#FFFFFF` | `#0C1118` | 页面主背景 |
| `--ax-surface` | `#F8FAFC` | `#121A24` | 浅层底面与代码块背景 |
| `--ax-tint` | `#F0F6FF` | `#152233` | 淡蓝悬停底色 |
| `--ax-ink` | `#181D26` | `#E8EEF6` | 标题与强对比文字 |
| `--ax-body` | `#333840` | `#C3CDDA` | 正文文字 |
| `--ax-muted` | `#5A6473` | `#93A1B3` | 辅助说明与摘要 |
| `--ax-quiet` | `#677287` | `#758498` | 元信息与页脚文字 |
| `--ax-line` | `#E0E2E6` | `#222C38` | 主边框与顶栏底线 |
| `--ax-accent` | `#1B61C9` | `#5AA2FF` | 强调色与链接 |
| `--ax-accent-hover` | `#254FAD` | `#8FC0FF` | 悬停强调色 |

### 状态语义色与代码语法色

| 分组 | 变量 | 浅色值 | 深色值 |
| --- | --- | --- | --- |
| 状态 | `--ax-success` / `--ax-success-bg` | `#0F7A5A` / `#E4F7EF` | `#5FD6A8` / `#102E25` |
| 状态 | `--ax-warning` / `--ax-warning-bg` | `#8A5A00` / `#FFF4DE` | `#F5BF4A` / `#2E2413` |
| 状态 | `--ax-danger` / `--ax-danger-bg` | `#B02A55` / `#FDE8EF` | `#FF8DAF` / `#331820` |
| 状态 | `--ax-note-primary-bg` | `#F0EBFF` | `#241D38` |
| 语法 | `--ax-code-fn` | `#6B3FD4` | `#B49BFF` |
| 语法 | `--ax-code-attr` | `#8A5A00` | `#F5BF4A` |
| 语法 | `--ax-code-string` | `#0F7A5A` | `#5FD6A8` |
| 语法 | `--ax-code-builtin` | `#0A6E93` | `#5FD3F5` |
| 语法 | `--ax-code-tag` | `#B02A55` | `#FF8DAF` |

### 系列色（`--ax-c1`–`--ax-c6`）

仅用于系列标签与主题圆点，可在 `series.yml` 中按条目指定 `color: c1` 至 `c6`：

| 色键 | 浅色前景色 | 浅色底色 | 深色前景色 | 深色底色 |
| --- | --- | --- | --- | --- |
| `c1` | `#1B61C9` | `#E8F1FF` | `#7FB2FF` | `#16263D` |
| `c2` | `#0A6E93` | `#E3F6FD` | `#5FD3F5` | `#102A33` |
| `c3` | `#0F7A5A` | `#E4F7EF` | `#5FD6A8` | `#102E25` |
| `c4` | `#3B49C8` | `#EEF0FF` | `#99A6FF` | `#1B2040` |
| `c5` | `#6B3FD4` | `#F0EBFF` | `#B49BFF` | `#241D38` |
| `c6` | `#B02A55` | `#FDE8EF` | `#FF8DAF` | `#331820` |

## 通过 `custom_css` 无侵入覆写

1. 在站点目录新建 `source/css/custom.css`：

```css
:root {
  --ax-accent: #0f766e;
  --ax-accent-hover: #0d5e58;
  --ax-tint: #f0fdfa;
}

[data-user-color-scheme="dark"] {
  --ax-accent: #2dd4bf;
  --ax-accent-hover: #5eead4;
  --ax-tint: #102a27;
}
```

2. 在站点 `_config.asterxu.yml` 中挂载：

```yaml
custom_css:
  - /css/custom.css
```

这样既能完整替换主色，也能在后续升级主题时保持零冲突。

## 自定义独立页

### 使用 `layout: page`

`page.ejs` 会渲染精简头图与正文容器，当页面 front matter 提供包含 2 项以上的 `ax_toc` 时，自动启用桌面右侧粘性页内导航与移动端吸顶胶囊条。由于 `page.ejs` 不自动包裹 `.markdown-body`，自定义 Markdown 页面建议在外层加上：

```markdown
---
title: 示例页面
ax_eyebrow: 文档
lead: 页面简要说明
---

<div class="markdown-body">

页面正文内容……

</div>
```

### 使用 `layout: about`

`about.ejs` 已内置 `.markdown-body`，直接撰写 Markdown 正文即可。标题优先读取 `theme.about.name`，副标题优先读取页面 front matter 的 `lead`。
