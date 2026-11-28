// Builds the GitHub Pages site (_site/index.html) from the editor page.
// Usage: node tools/make_site.js
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')
const body = fs.readFileSync(path.join(root, 'designer/index.html'), 'utf8')

const banner = ''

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
