'use strict';

module.exports = (hexo) => {
  const config = hexo.theme.config;
  if (!config.lazyload || !config.lazyload.enable) {
    return;
  }
  if (config.lazyload.onlypost) {
    hexo.extend.filter.register('after_post_render', (page) => {
      if (page.layout !== 'post' && !page.lazyload) {
        return;
      }
      if (page.lazyload !== false) {
        page.content = lazyImages(page.content);
        page.content = lazyComments(page.content);
      }
      return page;
    });
  } else {
    hexo.extend.filter.register('after_render:html', (html, data) => {
      if (!data.page || data.page.lazyload !== false) {
        html = lazyImages(html);
        html = lazyComments(html);
        return html;
      }
    });
  }
};

// 原生懒加载：不再注入占位图 srcset，改用 loading/decoding 属性。
// 这样无 JS 或 JS 失败时真实图片仍会被请求，LCP 也不依赖 DOMContentLoaded 之后执行的脚本。
// 主题配置 lazyload.loading_img / lazyload.offset_factor 仍保留以兼容旧配置，但不再读取。
const lazyImages = (htmlContent) => {
  return htmlContent.replace(/<img\b[^>]*>/gims, (str) => {
    if (/\blazyload\b/i.test(str)) {
      return str;
    }
    // 已有 loading 属性（例如文章手写 loading="eager"）时不覆盖作者意图
    if (/(?:^|\s)loading\s*=/i.test(str)) {
      return str;
    }
    return str.replace(/<img\b/i, (tag) => `${tag} loading="lazy" decoding="async"`);
  });
};

const lazyComments = (htmlContent) => {
  return htmlContent.replace(/<[^>]+?id="comments"[^>]*?>/gims, (str) => {
    if (/lazyload/i.test(str)) {
      return str;
    }
    return str.replace('id="comments"', 'id="comments" lazyload');
  });
};
