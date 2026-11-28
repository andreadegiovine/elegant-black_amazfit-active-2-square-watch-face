// Quadrante Elegant Black per Amazfit Active 2 Square.
// API: quella documentata per i quadranti Zepp OS (globali hmUI / hmSensor / timer).
// Posizioni, colori e dati arrivano da config.js, generato dal designer (tools/render_assets.js).
import { CFG } from './config'

const { aodTicks, W, H, img: IMG, color: COLOR, dateSize, dateY, rowY, rowGap, valueWidth, digit, zone, zones, options, icons, pivots } = CFG
const CX = W / 2
const CY = H / 2
const img = (n) => `${IMG}/${n}`
const TEXT_H = 40
const TEXT_W = 260

// id del designer -> nome del tipo dato Zepp OS (hmUI.data_type / hmUI.edit_type)
const TYPE_NAME = {
  battery: 'BATTERY',
  steps: 'STEP',
  hr: 'HEART',
  cal: 'CAL',
  dist: 'DISTANCE',
  stand: 'STAND',
  active: 'FAT_BURNING',
  pai: 'PAI_WEEKLY'
}
const editTypeOf = (id) => (hmUI.edit_type[TYPE_NAME[id]] !== undefined ? hmUI.edit_type[TYPE_NAME[id]] : hmUI.data_type[TYPE_NAME[id]])
const dataTypeOf = (id) => hmUI.data_type[TYPE_NAME[id]]

// Livelli di visualizzazione: normale, schermo spento (AOD), modifica
const LV_NORMAL = hmUI.show_level.ONLY_NORMAL
const LV_AOD = hmUI.show_level.ONAL_AOD !== undefined ? hmUI.show_level.ONAL_AOD : hmUI.show_level.ONLY_AOD
const LV_EDIT = hmUI.show_level.ONLY_EDIT

const DAYS = ['LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB', 'DOM'] // time.week: 1 = lunedì (da verificare)
const pad = (n) => String(n).padStart(2, '0')

const FONT_ARRAY = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => img(`font_${n}.png`))

// Always-On Display: only ticks and hour/minute hands.
// Created with the AOD show level in every build; when the system builds the face directly in AOD
// (hmSetting.getScreenType() === AOD, as in the official editable-pointer example) only these are created.
function buildAod() {
  aodTicks.forEach((t) => hmUI.createWidget(hmUI.widget.IMG, { x: t.x, y: t.y, src: t.src, show_level: LV_AOD }))
  hmUI.createWidget(hmUI.widget.TIME_POINTER, {
    hour_centerX: CX, hour_centerY: CY,
    hour_posX: pivots.hour.x, hour_posY: pivots.hour.y, hour_path: img('hour_aod.png'),
    minute_centerX: CX, minute_centerY: CY,
    minute_posX: pivots.minute.x, minute_posY: pivots.minute.y, minute_path: img('minute_aod.png'),
    show_level: LV_AOD
  })
  hmUI.createWidget(hmUI.widget.IMG, { x: CX - 12, y: CY - 12, w: 24, h: 24, src: img('center_aod.png'), show_level: LV_AOD })
}

function isAodScreen() {
  try {
    return typeof hmSetting !== 'undefined' && hmSetting.getScreenType() === hmSetting.screen_type.AOD
  } catch (e) {
    return false
  }
}

WatchFace({
  build() {
    console.log('elegant-black: build start')
    try {
      console.log('elegant-black: show_level ' + JSON.stringify(hmUI.show_level) + ' screen ' + (typeof hmSetting !== 'undefined' ? hmSetting.getScreenType() + ' ' + JSON.stringify(hmSetting.screen_type) : 'n/a'))
    } catch (e) {
      console.log('elegant-black: debug error ' + e)
    }
    if (isAodScreen()) {
      console.log('elegant-black: AOD build')
      buildAod()
      return
    }
    // Sfondo: con numeri in modalità normale, solo tacche in AOD
    hmUI.createWidget(hmUI.widget.IMG, { x: 0, y: 0, w: W, h: H, src: img('bg.png'), show_level: LV_NORMAL | LV_EDIT })

    // Data
    const time = hmSensor.createSensor(hmSensor.id.TIME)
    const dateText = hmUI.createWidget(hmUI.widget.TEXT, {
      x: CX - TEXT_W / 2, y: dateY - TEXT_H / 2, w: TEXT_W, h: TEXT_H,
      color: COLOR, text_size: dateSize,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.NONE,
      text: '',
      show_level: LV_NORMAL | LV_EDIT
    })
    const updateDate = () => {
      dateText.setProperty(hmUI.prop.TEXT,
        `${DAYS[(time.week - 1 + 7) % 7]} ${pad(time.day)}/${pad(time.month)}/${pad(time.year % 100)}`)
    }
    updateDate()
    timer.createTimer(60000, 60000, updateDate, {})

    // Riga dati: ogni zona mostra un dato (valore a destra + icona), modificabile dall'orologio
    const drawData = (z, id) => {
      hmUI.createWidget(hmUI.widget.TEXT_IMG, {
        x: z.x, y: Math.round(rowY - digit.h / 2), w: valueWidth, h: digit.h,
        type: dataTypeOf(id),
        font_array: FONT_ARRAY,
        dot_image: img('font_dot.png'),
        h_space: 0,
        align_h: hmUI.align.RIGHT,
        show_level: LV_NORMAL
      })
      const ic = icons[id]
      hmUI.createWidget(hmUI.widget.IMG, {
        x: z.x + valueWidth + rowGap, y: Math.round(rowY - ic.h / 2), src: ic.src,
        show_level: LV_NORMAL
      })
    }

    zones.forEach((z, i) => {
      let id = z.def
      if (CFG.editable && options.length) {
        const group = hmUI.createWidget(hmUI.widget.WATCHFACE_EDIT_GROUP, {
          edit_id: 101 + i,
          x: z.x, y: z.y, w: zone.w, h: zone.h,
          select_image: img('select.png'),
          un_select_image: img('unselect.png'),
          default_type: editTypeOf(z.def),
          optional_types: options.map((o) => ({ type: editTypeOf(o), preview: icons[o].preview })),
          count: options.length,
          tips_BG: img('tip.png'),
          tips_x: zone.w / 2 - 60,
          tips_y: -50,
          tips_width: 120,
          tips_margin: 10
        })
        const current = group.getProperty(hmUI.prop.CURRENT_TYPE)
        id = options.find((o) => editTypeOf(o) === current) || z.def
      }
      drawData(z, id)
    })

    // Maschere della modalità modifica (come da esempio nella documentazione)
    if (CFG.editable && options.length) {
      hmUI.createWidget(hmUI.widget.WATCHFACE_EDIT_MASK, { x: 0, y: 0, w: W, h: H, src: img('mask100.png'), show_level: LV_EDIT })
      hmUI.createWidget(hmUI.widget.WATCHFACE_EDIT_FG_MASK, { x: 0, y: 0, w: W, h: H, src: img('mask70.png'), show_level: LV_EDIT })
    }

    // Lancette modalità normale (con secondi)
    hmUI.createWidget(hmUI.widget.TIME_POINTER, {
      hour_centerX: CX, hour_centerY: CY,
      hour_posX: pivots.hour.x, hour_posY: pivots.hour.y, hour_path: img('hour.png'),
      minute_centerX: CX, minute_centerY: CY,
      minute_posX: pivots.minute.x, minute_posY: pivots.minute.y, minute_path: img('minute.png'),
      second_centerX: CX, second_centerY: CY,
      second_posX: pivots.second.x, second_posY: pivots.second.y, second_path: img('second.png'),
      show_level: LV_NORMAL
    })

    // Perno centrale
    hmUI.createWidget(hmUI.widget.IMG, { x: CX - 12, y: CY - 12, w: 24, h: 24, src: img('center.png'), show_level: LV_NORMAL })
    buildAod()

    // TEMPORARY diagnostics: shows how this watch names the display levels (to fix the AOD)
    // native objects do not stringify: read each candidate name one by one
    const show = (obj, names) => names.map((n) => {
      let v
      try { v = obj ? obj[n] : undefined } catch (e) { v = 'err' }
      return n + '=' + String(v)
    }).join(' ')
    let diag = ''
    try {
      diag = 'SL ' + show(hmUI.show_level, ['ONLY_NORMAL', 'ONAL_NORML', 'ONAL_AOD', 'ONLY_AOD', 'ONLY_EDIT', 'ALL']) +
        ' | ST ' + (typeof hmSetting !== 'undefined'
          ? hmSetting.getScreenType() + ' ' + show(hmSetting.screen_type, ['NORMAL', 'AOD', 'WATCHFACE', 'SETTINGS', 'APP'])
          : 'n/a')
    } catch (e) {
      diag = 'ERR ' + e
    }
    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20, y: CY + 30, w: W - 40, h: 110,
      color: 0xffff00, text_size: 16,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.WRAP !== undefined ? hmUI.text_style.WRAP : hmUI.text_style.NONE,
      text: diag,
      show_level: LV_NORMAL
    })
    console.log('elegant-black: build done')
  },
  onInit() {
    console.log('elegant-black: init')
  },
  onDestroy() {}
})
