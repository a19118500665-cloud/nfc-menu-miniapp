/**
 * 轻量自检：JSON 能否解析、页面四件套是否齐全、JS 语法是否正确
 * 用法：node tools/check.js
 */
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const root = path.join(__dirname, '..')
const mp = path.join(root, 'miniprogram')
let errors = 0
const log = (s) => console.log(s)
const bad = (s) => {
  errors += 1
  console.error('  ✗ ' + s)
}

function walk(dir, out = []) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else out.push(p)
  })
  return out
}

const files = walk(mp).concat(walk(path.join(root, 'cloudfunctions')))

log('\n[1/3] JSON 解析')
files
  .filter((f) => f.endsWith('.json'))
  .forEach((f) => {
    try {
      JSON.parse(fs.readFileSync(f, 'utf8'))
    } catch (e) {
      bad(path.relative(root, f) + ' → ' + e.message)
    }
  })

log('[2/3] app.json 页面文件完整性')
const appJson = JSON.parse(fs.readFileSync(path.join(mp, 'app.json'), 'utf8'))
appJson.pages.forEach((p) => {
  ;['js', 'wxml', 'json'].forEach((ext) => {
    const target = path.join(mp, p + '.' + ext)
    if (!fs.existsSync(target)) bad('缺少 ' + path.relative(root, target))
  })
})
if (appJson.tabBar) {
  appJson.tabBar.list.forEach((t) => {
    if (!fs.existsSync(path.join(mp, t.pagePath + '.wxml'))) bad('tabBar 页面不存在: ' + t.pagePath)
  })
}

log('[3/3] JS 语法')
files
  .filter((f) => f.endsWith('.js'))
  .forEach((f) => {
    try {
      execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' })
    } catch (e) {
      bad(path.relative(root, f) + ' → ' + String(e.stderr || e.message).split('\n')[0])
    }
  })

// 静态资源引用检查
const wxmlFiles = files.filter((f) => f.endsWith('.wxml'))
wxmlFiles.forEach((f) => {
  const src = fs.readFileSync(f, 'utf8')
  const re = /src="(\/assets\/[^"{}]+)"/g
  let m
  while ((m = re.exec(src))) {
    const target = path.join(mp, m[1])
    if (!fs.existsSync(target)) bad('引用不存在的图片: ' + m[1] + ' @ ' + path.relative(root, f))
  }
})

if (errors === 0) {
  log('\n✓ 全部检查通过')
} else {
  console.error('\n共 ' + errors + ' 个问题')
  process.exit(1)
}
