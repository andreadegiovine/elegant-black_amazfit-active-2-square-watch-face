// Minimal test watch face (new @zos/ui API): background + hands only.
import { createWidget, widget } from '@zos/ui'

WatchFace({
  build() {
    createWidget(widget.IMG, { x: 0, y: 0, w: 390, h: 450, src: 'bg.png' })
    createWidget(widget.TIME_POINTER, {
      hour_centerX: 195, hour_centerY: 225, hour_posX: 12, hour_posY: 109, hour_path: 'hour.png',
      minute_centerX: 195, minute_centerY: 225, minute_posX: 12, minute_posY: 164, minute_path: 'minute.png',
      second_centerX: 195, second_centerY: 225, second_posX: 6, second_posY: 150, second_path: 'second.png'
    })
  },
  onInit() {},
  onDestroy() {}
})
