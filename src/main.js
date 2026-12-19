import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import './assets/glyphs/glyph.css'

// ECharts-GL 的 2D 画布会做像素读回，提前声明 willReadFrequently，避免浏览器性能告警
const originalGetContext = HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext = function (type, options) {
  if (type === '2d') {
    return originalGetContext.call(this, type, { ...(options || {}), willReadFrequently: true })
  }
  return originalGetContext.call(this, type, options)
}

createApp(App).mount('#app')
