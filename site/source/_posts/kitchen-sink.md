---
title: 全元素排版与组件示例
date: 2026-12-29 10:00:00
categories: 在线示例
tags: [示例, 排版, Tag插件]
description: AsterXu Theme 的全元素排版样本页，涵盖标题层级、代码块、表格、引用、内置 Tag 组件与脚注。
---

本页集中展示 AsterXu Theme 对常用 Markdown 元素与内置 Tag 插件的渲染效果。阅读时可以顺便体验右侧粘性目录、顶部阅读进度条、右上角深浅色切换以及 `Ctrl+K` / `⌘+K` 本地搜索。

## 标题与基础排版

正文默认采用 `1.72` 行高与 `720px` 舒适阅读宽度，支持**加粗**、*斜体*、~~删除线~~、行内代码（如 `ax-tokens.styl`）以及站内链接（例如返回 [快速开始与安装](../quick-start/)）。

### 三级标题示例

这一节用于演示 TOC 的多级缩进与高亮跟随。长标题在目录中采用块级悬挂缩进，避免多行文本出现点击死区。

#### 四级标题示例

四级标题适合承载更细粒度的说明或参数细节。

> 这是一段引用块。技术写作里常用来强调设计原则、外部结论或适用前提，主题将其桥接到统一的细边框与语义色变量。

### 列表与任务列表

- 第一层无序列表
  - 嵌套子项 A：支持多级缩进与清晰间距
  - 嵌套子项 B：行内 `code` 与 **强调** 混合排版
- 第二层有序列表演示：
  1. 先安装主题并启用 `theme: asterxu`
  2. 在 `_config.asterxu.yml` 中按需覆写
  3. 构建并检查本地预览与深浅色对比度

## 表格

表格使用细线分隔与语义化背景，窄屏下支持横向滚动而不会撑破页面布局。

| 特性 | 默认状态 | 对应配置项 | 备注 |
| --- | --- | --- | --- |
| 本地搜索 | 开启 | `search.enable` | 纯文本索引，按 `Ctrl/⌘ K` 唤起 |
| 深色模式 | 自动 | `dark_mode.default` | 支持 `auto` / `light` / `dark` |
| 代码复制 | 开启 | `code.copy_btn` | 右上角一键复制 |
| 文章目录 | 开启 | `post.toc.enable` | 桌面右侧粘性，移动端折叠 |
| 阅读进度条 | 开启 | `ax-read-progress` | 随正文滚动实时推进 |

## 代码块与语法高亮

语法高亮色通过 `--ax-code-*` 变量与系列色解耦，在浅色与深色模式下保持一致的可读性。

### YAML 配置

```yaml
title: AsterXu Theme
url: https://aster-xu-lab.github.io/hexo-theme-asterxu
root: /hexo-theme-asterxu/
theme: asterxu
```

### JavaScript

```js
export function formatReadIndex(index) {
  return String(index + 1).padStart(2, '0');
}
```

### Shell

```sh
npm ci --prefix site
node test/site.cjs --out=site/public
```

### Java

```java
public record ThemeSpec(String name, String hexoVersion, boolean darkMode) {
    public boolean supportsAutoScheme() {
        return darkMode;
    }
}
```

## 内置 Tag 组件

主题在 `scripts/tags/` 中提供了若干实用 Tag 插件，开箱即可在 Markdown 中使用。

### 提示框（`note`）

{% note info %}
**info**：用于补充说明、配置提示或阅读导航。
{% endnote %}

{% note success %}
**success**：用于标记已完成步骤或推荐实践。
{% endnote %}

{% note warning %}
**warning**：用于提醒兼容性条件或常见坑位。
{% endnote %}

{% note danger %}
**danger**：用于警示不可逆操作或破坏性变更。
{% endnote %}

{% note primary %}
**primary**：用于突出核心概念或重要结论。
{% endnote %}

### 徽章标签（`label`）

行内状态标记：{% label primary @Primary %} {% label info @Info %} {% label success @Success %} {% label warning @Warning %} {% label danger @Danger %}

### 折叠块（`fold`）

{% fold info @点击展开 _config.asterxu.yml 最小示例 %}
```yaml
navbar:
  blog_title: "AsterXu Theme"
  github: https://github.com/aster-xu-lab/hexo-theme-asterxu

dark_mode:
  enable: true
  default: auto
```
{% endfold %}

### 复选框（`cb`）

{% cb 已启用纯文本本地搜索, true, false, true %}
{% cb 已启用深浅色自动跟随系统, true, false, true %}
{% cb 按需启用评论插件或统计, false, false, true %}

### 按钮（`btn`）

{% btn https://github.com/aster-xu-lab/hexo-theme-asterxu, 访问 GitHub 仓库, 在新窗口打开 %}

## 脚注与交互体验

AsterXu Theme 支持文章脚注语法[^1]，脚注内容会自动汇总在正文末尾并带双向跳转锚点。

除了静态排版，你还可以立即尝试以下交互：

1. 点击顶栏右侧的月亮/太阳图标，在深浅色模式间切换。
2. 按下 `Ctrl+K`（macOS 为 `⌘+K`）打开本地搜索弹窗，输入“Token”或“子路径”查看高亮摘要。
3. 缩小浏览器窗口至移动端宽度，查看顶部折叠菜单与文首折叠目录。

[^1]: 这是 AsterXu Theme 脚注渲染的示例说明，用于确认文末引用区域与正文间距一致。
