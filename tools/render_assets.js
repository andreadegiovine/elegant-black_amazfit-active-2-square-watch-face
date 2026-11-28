// Genera gli asset PNG e watchface/config.js dal designer HTML.
// Uso: node tools/render_assets.js [config.json]
// Senza argomento usa i valori di default del designer.
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

;(async () => {
  const root = path.resolve(__dirname, '..')
  const html = '<!doctype html><meta charset="utf-8">' + fs.readFileSync(path.join(root, 'designer/index.html'), 'utf8')
  const cfgFile = process.argv[2]
  const override = cfgFile ? JSON.parse(fs.readFileSync(cfgFile, 'utf8')) : {}
  const browser = await chromium.launch()
  const page = await browser.newPage({ deviceScaleFactor: 1 })
  await page.setContent(html)
  const { parts, cfg, geom: g } = await page.evaluate((o) => {
    const c = Object.assign({}, WATCH.DEFAULTS, o)
    return { parts: WATCH.exportParts(c), cfg: c, geom: WATCH.rowGeom(c) }
  }, override)

  const sizes = {}
  const pivots = {}
  for (const [name, p] of Object.entries(parts)) {
    await page.setViewportSize({ width: p.w, height: p.h })
    await page.setContent('<!doctype html><body style="margin:0;background:transparent">' + p.svg)
    const transparent = !name.startsWith('bg')
    await page.screenshot({ path: path.join(root, 'assets', 'default', name), omitBackground: transparent, clip: { x: 0, y: 0, width: p.w, height: p.h } })
    sizes[name] = { w: p.w, h: p.h }
    if (p.px !== undefined) pivots[name] = { x: p.px, y: p.py }
  }
  const icons = {}
  for (const id of g.used) {
    icons[id] = { src: `icon_${id}.png`, preview: `preview_${id}.png`, w: sizes[`icon_${id}.png`].w, h: sizes[`icon_${id}.png`].h }
  }
  const out = {
    W: cfg.W, H: cfg.H,
    color: parseInt(cfg.colorNormal.slice(1), 16),
    dateSize: cfg.dateSize, dateY: cfg.dateY,
    editable: !!cfg.editable,
    rowY: g.y0, rowGap: cfg.rowGap,
    valueWidth: g.vw, digit: { w: g.digitW, h: g.digitH },
    zone: { w: g.zw, h: g.zh },
    zones: g.zones.map((z) => ({ n: z.n, x: z.x, y: z.y, def: z.id })),
    options: cfg.editable ? g.used : [],
    icons,
    pivots: { hour: pivots['hour.png'], minute: pivots['minute.png'], second: pivots['second.png'] }
  }
  fs.writeFileSync(path.join(root, 'watchface/config.js'),
    '// Generato da tools/render_assets.js a partire dal designer: non modificare a mano.\nexport const CFG = ' + JSON.stringify(out, null, 2) + '\n')
  await browser.close()
  console.log('zone:', out.zones.map((z) => z.def).join(', '), '| opzioni:', out.options.join(', '), '| config.js scritto')
})()
