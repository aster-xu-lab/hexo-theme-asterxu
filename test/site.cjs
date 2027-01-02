const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const repository = path.resolve(__dirname, '..')
const siteDir = path.join(repository, 'site')
const siteModules = path.join(siteDir, 'node_modules')
const exampleModules = path.join(repository, 'example', 'node_modules')
const modules = fs.existsSync(path.join(siteModules, 'hexo', 'bin', 'hexo')) ? siteModules : exampleModules
const hexo = path.join(modules, 'hexo', 'bin', 'hexo')
assert.ok(fs.existsSync(hexo), 'Run npm ci --prefix site (or example) first.')

const outArg = process.argv.find(arg => arg.startsWith('--out='))
const copyOutDir = outArg ? path.resolve(process.cwd(), outArg.slice('--out='.length)) : null

const root = '/hexo-theme-asterxu/'
const siteUrl = 'https://aster-xu-lab.github.io' + root
const runtimeEntries = ['languages', 'layout', 'scripts', 'source', 'templates', '_config.yml', 'package.json']
const requiredFiles = [
  'index.html',
  'docs/index.html',
  'quick-start/index.html',
  'configuration/index.html',
  'kitchen-sink/index.html',
  'customization/index.html',
  'changelog/index.html',
  'about/index.html',
  'tags/index.html',
  'categories/index.html',
  '404.html',
  'local-search.xml',
  'robots.txt',
  'sitemap.xml',
  'img/asterxu/og-default.jpg'
]

function collectHtmlFiles(dir, base = dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      collectHtmlFiles(full, base, acc)
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      acc.push(path.relative(base, full).split(path.sep).join('/'))
    }
  }
  return acc
}

function collectIds(html) {
  const ids = new Set()
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
    ids.add(id)
  }
  return ids
}

const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'asterxu-site-'))
try {
  for (const file of ['package.json', '_config.yml', '_config.asterxu.yml']) {
    fs.copyFileSync(path.join(siteDir, file), path.join(stage, file))
  }
  fs.cpSync(path.join(siteDir, 'source'), path.join(stage, 'source'), { recursive: true })
  if (fs.existsSync(path.join(siteDir, 'scripts'))) {
    fs.cpSync(path.join(siteDir, 'scripts'), path.join(stage, 'scripts'), { recursive: true })
  }
  fs.symlinkSync(modules, path.join(stage, 'node_modules'), 'junction')

  const stagedTheme = path.join(stage, 'themes', 'asterxu')
  fs.mkdirSync(stagedTheme, { recursive: true })
  for (const entry of runtimeEntries) {
    fs.cpSync(path.join(repository, entry), path.join(stagedTheme, entry), { recursive: true })
  }

  const build = spawnSync(process.execPath, [hexo, 'generate', '--bail', '--force'], {
    cwd: stage,
    encoding: 'utf8',
    timeout: 60000,
    env: { ...process.env, TZ: 'Asia/Shanghai' }
  })
  if (build.error) throw build.error
  const log = build.stdout + build.stderr
  assert.equal(build.status, 0, log)
  assert.doesNotMatch(log, /\b(?:ERROR|FATAL)\b/, log)

  const out = path.join(stage, 'public')
  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(out, rel)), 'Missing generated file: ' + rel)
  }

  const searchXml = fs.readFileSync(path.join(out, 'local-search.xml'), 'utf8')
  for (const expectedUrl of [root + 'quick-start/', root + 'kitchen-sink/', root + 'about/']) {
    assert.ok(searchXml.includes(expectedUrl), 'local-search.xml missing ' + expectedUrl)
  }

  const robotsTxt = fs.readFileSync(path.join(out, 'robots.txt'), 'utf8')
  assert.ok(robotsTxt.includes('Sitemap: ' + siteUrl + 'sitemap.xml'), 'robots.txt missing sitemap URL')

  const sitemapXml = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8')
  assert.ok(!sitemapXml.includes('404.html'), 'sitemap.xml must not include 404.html')
  for (const rel of ['', 'docs/', 'quick-start/', 'configuration/', 'kitchen-sink/', 'customization/', 'changelog/', 'about/']) {
    assert.ok(sitemapXml.includes(`<loc>${siteUrl}${rel}</loc>`), 'sitemap.xml missing ' + siteUrl + rel)
  }
  for (const [, loc] of sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    assert.ok(loc.startsWith(siteUrl), 'sitemap.xml loc outside siteUrl: ' + loc)
    const locPath = decodeURIComponent(new URL(loc).pathname).slice(root.length)
    const locRel = (!locPath || locPath.endsWith('/')) ? (locPath + 'index.html') : locPath
    assert.ok(fs.existsSync(path.join(out, locRel)), 'sitemap.xml references missing file: ' + locRel)
  }

  const origin = new URL(siteUrl).origin
  const htmlFiles = collectHtmlFiles(out)
  const idCache = new Map()
  const getIds = relPath => {
    if (!idCache.has(relPath)) {
      idCache.set(relPath, collectIds(fs.readFileSync(path.join(out, relPath), 'utf8')))
    }
    return idCache.get(relPath)
  }

  const brokenLinks = []
  const brokenAnchors = []
  const brokenOg = []

  for (const rel of htmlFiles) {
    const html = fs.readFileSync(path.join(out, rel), 'utf8')
    const baseUrl = new URL(rel, siteUrl)
    for (const [, ogUrl] of html.matchAll(/<meta\s+property="og:image"\s+content="([^"]+)"/g)) {
      const target = new URL(ogUrl, baseUrl)
      if (target.origin !== origin) continue
      const pathname = decodeURIComponent(target.pathname)
      if (!pathname.startsWith(root)) {
        brokenOg.push(`${rel} -> ${ogUrl} (outside root ${root})`)
        continue
      }
      const ogRel = pathname.slice(root.length)
      if (!fs.existsSync(path.join(out, ogRel))) {
        brokenOg.push(`${rel} -> ${ogUrl} (missing ${ogRel})`)
      }
    }
    for (const [, ref] of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
      if (!ref || /^(?:mailto:|tel:|javascript:|data:)/i.test(ref)) continue
      if (ref === '#') continue

      let targetUrl
      if (ref.startsWith('#')) {
        targetUrl = new URL(baseUrl.href)
        targetUrl.hash = ref
      } else {
        targetUrl = new URL(ref, baseUrl)
      }

      if (targetUrl.origin !== origin) continue
      const pathname = decodeURIComponent(targetUrl.pathname)
      if (!pathname.startsWith(root)) {
        // Explicit link to the sibling User Pages blog (https://aster-xu-lab.github.io/)
        if (/^https?:\/\//i.test(ref) && pathname === '/') continue
        brokenLinks.push(`${rel} -> ${ref} (outside root ${root})`)
        continue
      }

      const subPath = pathname.slice(root.length)
      const targetRel = (!subPath || pathname.endsWith('/'))
        ? (subPath ? subPath + 'index.html' : 'index.html')
        : subPath
      const diskPath = path.join(out, targetRel)
      if (!fs.existsSync(diskPath)) {
        brokenLinks.push(`${rel} -> ${ref} (missing ${targetRel})`)
        continue
      }

      if (targetUrl.hash && targetRel.endsWith('.html')) {
        const fragment = decodeURIComponent(targetUrl.hash.slice(1))
        if (fragment && !getIds(targetRel).has(fragment)) {
          brokenAnchors.push(`${rel} -> ${ref} (missing #${fragment} in ${targetRel})`)
        }
      }
    }
  }

  assert.equal(brokenLinks.length, 0, 'Broken links:\n' + brokenLinks.join('\n'))
  assert.equal(brokenAnchors.length, 0, 'Broken anchors:\n' + brokenAnchors.join('\n'))
  assert.equal(brokenOg.length, 0, 'Broken og:image:\n' + brokenOg.join('\n'))

  if (copyOutDir) {
    fs.rmSync(copyOutDir, { recursive: true, force: true })
    fs.cpSync(out, copyOutDir, { recursive: true })
  }

  console.log(`Theme site verified (${htmlFiles.length} HTML files, root=${root})${copyOutDir ? ' -> ' + copyOutDir : ''}`)
} finally {
  fs.rmSync(stage, { recursive: true, force: true })
}
