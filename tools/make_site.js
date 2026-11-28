// Builds the GitHub Pages site (_site/index.html) from the editor page.
// Usage: node tools/make_site.js [owner/repo]
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')
const repo = process.argv[2] || process.env.GITHUB_REPOSITORY || ''
const body = fs.readFileSync(path.join(root, 'designer/index.html'), 'utf8')

const banner = repo
  ? `<div class="gh-banner"><span>Copy the configuration, then paste it into the <a href="https://github.com/${repo}/actions/workflows/build.yml">Build watch face</a> workflow (Run workflow &rarr; <code>config</code>) to get your <code>.zab</code> package.</span></div>
<style>
.gh-banner{background:#16171a;color:#eceded;font:13px/1.5 system-ui,sans-serif;padding:8px 16px;text-align:center}
.gh-banner a{color:#7aa2ff}.gh-banner code{font-family:ui-monospace,monospace}
</style>`
  : ''

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>html,body{margin:0}body{font-size:14px}</style>
</head>
<body>
${banner}
${body}
</body>
</html>
`
fs.mkdirSync(path.join(root, '_site'), { recursive: true })
fs.writeFileSync(path.join(root, '_site/index.html'), html)
for (const f of ['docs/preview.png']) {
  if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(root, '_site', path.basename(f)))
}
console.log('_site/index.html written')
