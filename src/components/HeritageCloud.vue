<template>
  <Teleport to="body">
    <div v-if="visible" class="hc-mask" @click.self="close">
      <div class="hc-modal">
        <header class="hc-head">
          <div class="hc-title">时空名录<span>公元纪年---具体文物保点</span></div>
          <div class="hc-actions">
            <button class="hc-btn" type="button" :disabled="loading || !periodPoints.length" @click="refreshNames">换一批</button>
            <button class="hc-close" type="button" @click="close">✕</button>
          </div>
        </header>

        <section class="hc-timeline">
          <div class="hc-year">
            <b>{{ yearText }}</b>
            <span>{{ currentPeriod }}---共 {{ periodCount }} 处国保单位</span>
          </div>
          <div class="hc-slider-wrap">
            <div class="hc-track">
              <span v-for="mark in yearMarks" :key="mark" class="hc-mark" :style="{ left: markPercent(mark) }">
                <i></i><em>{{ markText(mark) }}</em>
              </span>
              <span class="hc-thumb" :style="{ left: yearPercent }"></span>
            </div>
            <input
              class="hc-range"
              type="range"
              :min="YEAR_MIN"
              :max="YEAR_MAX"
              step="1"
              v-model.number="year"
              aria-label="年份"
            />
          </div>
          <div class="hc-dynasties">
            <button
              v-for="d in DYNASTIES"
              :key="d.name"
              type="button"
              :class="{ active: d.name === currentPeriod }"
              @click="selectDynasty(d)"
            >{{ d.name }}</button>
          </div>
        </section>

        <div class="hc-body">
          <section
            ref="stageEl"
            class="hc-cloud"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointerleave="onPointerUp"
            @pointercancel="onPointerUp"
          >
            <svg class="hc-lines" width="100%" height="100%">
              <line v-for="(edge, idx) in edges" :key="edge.k" :ref="(el) => setLineRef(el, idx)" />
            </svg>
            <div
              v-for="(word, idx) in words"
              :key="word.key"
              :ref="(el) => setWordRef(el, idx)"
              class="hc-word"
              :class="{ selected: selectedKey === word.key }"
              @click="onWordClick(word)"
            >{{ word.name }}</div>

            <div v-if="loading" class="hc-loading"><span></span>正在读取 {{ currentPeriod }} 名录…</div>

            <div v-if="selectedWord" class="hc-detail">
              <button type="button" class="hc-detail-close" @click="selectedWord = null">✕</button>
              <img
                v-if="selectedPhoto"
                class="hc-detail-photo"
                :src="selectedPhoto.src"
                :alt="`${selectedPhoto.title} 实景参考`"
              />
              <span v-if="selectedPhoto" class="hc-detail-credit">实景参考---{{ selectedPhoto.title }}---{{ selectedPhoto.place }}</span>
              <b>{{ selectedWord.name }}</b>
              <p>{{ selectedWord.period || '—' }}---{{ selectedWord.province || '—' }}</p>
              <p>{{ selectedWord.type || '—' }}<template v-if="selectedWord.batch">---{{ selectedWord.batch }}</template></p>
            </div>

            <p class="hc-hint">拖动旋转---点击名称查看---换一批重新抽取</p>
          </section>

          <aside class="hc-side">
            <div class="hc-side-head">
              <b>{{ currentPeriod }}名录</b>
              <span>{{ periodCount }} 处</span>
            </div>
            <ul class="hc-list">
              <li
                v-for="word in words"
                :key="word.key"
                :class="{ selected: selectedKey === word.key }"
                @click="onWordClick(word)"
              >
                <i></i>
                <span class="name" :title="word.name">{{ word.name }}</span>
                <span class="meta">{{ shortProvince(word.province) }}</span>
              </li>
            </ul>
            <p class="hc-side-note">
              时间轴按公元纪年映射到朝代，再从数据库读取该朝代的全国重点文物保护单位。
              “换一批”会在当前朝代内重新抽取名称，拖动词云可 360° 旋转。
            </p>
          </aside>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount, nextTick } from 'vue'
import { fetchByPeriod } from '../api'
import { pointPhoto } from '../assets/photos'

const props = defineProps({
  visible: { type: Boolean, default: false }
})
const emit = defineEmits(['update:visible'])

const YEAR_MIN = -3000
const YEAR_MAX = 1911

const DYNASTIES = [
  { name: '旧石器时代', start: -3000, end: -2500 },
  { name: '新石器时代', start: -2500, end: -2070 },
  { name: '夏', start: -2070, end: -1600 },
  { name: '商', start: -1600, end: -1046 },
  { name: '西周春秋', start: -1046, end: -476 },
  { name: '战国', start: -475, end: -221 },
  { name: '秦', start: -221, end: -207 },
  { name: '汉', start: -206, end: 220 },
  { name: '三国', start: 220, end: 280 },
  { name: '晋', start: 266, end: 420 },
  { name: '南北朝', start: 420, end: 589 },
  { name: '隋', start: 581, end: 618 },
  { name: '唐', start: 618, end: 907 },
  { name: '五代', start: 907, end: 960 },
  { name: '宋', start: 960, end: 1279 },
  { name: '辽', start: 916, end: 1125 },
  { name: '金', start: 1115, end: 1234 },
  { name: '元', start: 1271, end: 1368 },
  { name: '明', start: 1368, end: 1644 },
  { name: '清', start: 1644, end: 1911 }
]
// 朝代重叠区间（宋/辽/金、五代/辽）下，给每个朝代一个可被年份映射命中的代表年份
const SAMPLE_YEARS = {
  旧石器时代: -2800, 新石器时代: -2300, 夏: -1800, 商: -1300, 西周春秋: -900, 战国: -500,
  秦: -214, 汉: 100, 三国: 250, 晋: 350, 南北朝: 500, 隋: 600, 唐: 715, 五代: 910,
  宋: 1000, 辽: 940, 金: 1150, 元: 1300, 明: 1500, 清: 1750
}
const yearMarks = [-2500, -1500, -500, 0, 500, 1000, 1500, 1900]

const findDynasty = (y) => {
  const hits = DYNASTIES.filter((d) => y >= d.start && y <= d.end)
  if (!hits.length) return DYNASTIES[DYNASTIES.length - 1]
  // 重叠区间（宋/辽/金）取起始更晚者，符合“该年已进入的新朝”
  hits.sort((a, b) => b.start - a.start)
  return hits[0]
}

const year = ref(715)
const currentPeriod = computed(() => findDynasty(year.value).name)
const yearText = computed(() => {
  if (year.value < 0) return `公元前 ${Math.abs(year.value)} 年`
  if (year.value === 0) return '公元元年'
  return `公元 ${year.value} 年`
})
const yearPercent = computed(() => `${((year.value - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100}%`)
const markPercent = (mark) => `${((mark - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100}%`
const markText = (mark) => {
  if (mark < 0) return `前${Math.abs(mark)}`
  if (mark === 0) return '公元元年'
  return String(mark)
}

/* ---------------- 数据 ---------------- */
const pointCache = new Map()
const periodPoints = ref([])
const periodCount = ref(0)
const loading = ref(false)
let loadToken = 0

const words = ref([])
const edges = ref([])
const selectedWord = ref(null)
const selectedKey = ref('')
const selectedPhoto = computed(() => (selectedWord.value ? pointPhoto(selectedWord.value) : null))

const shortProvince = (name) => String(name || '')
  .replace(/维吾尔自治区$/, '')
  .replace(/壮族自治区$/, '')
  .replace(/回族自治区$/, '')
  .replace(/特别行政区$/, '')
  .replace(/自治区$/, '')
  .replace(/[省市]$/, '')

const shuffle = (arr) => {
  const copy = arr.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const loadPeriod = async (period) => {
  const token = ++loadToken
  loading.value = true
  selectedWord.value = null
  selectedKey.value = ''
  try {
    let points = pointCache.get(period)
    if (!points) {
      points = (await fetchByPeriod(period)) || []
      pointCache.set(period, points)
    }
    if (token !== loadToken) return
    periodPoints.value = points
    periodCount.value = points.length
    sampleWords()
  } catch (error) {
    console.error('读取朝代名录失败', error)
    if (token === loadToken) {
      periodPoints.value = []
      periodCount.value = 0
      words.value = []
      edges.value = []
    }
  } finally {
    if (token === loadToken) loading.value = false
  }
}

const WORDS_PER_SWAP = 14

const sampleWords = () => {
  selectedWord.value = null
  selectedKey.value = ''
  const pool = periodPoints.value.filter((p) => p && p.name)
  if (!pool.length) {
    words.value = []
    edges.value = []
    wordEls.length = 0
    lineEls.length = 0
    return
  }
  const seen = new Map()
  for (const p of pool) {
    const key = `${p.name}|${p.province || ''}`
    if (!seen.has(key)) seen.set(key, p)
  }
  const picked = shuffle([...seen.values()]).slice(0, WORDS_PER_SWAP)
  words.value = picked.map((p, index) => ({
    ...p,
    key: `${p.name}|${p.province || ''}|${index}`,
    accent: index % 5 === 2
  }))
  buildGeometry(picked.length)
  wordEls.length = 0
  lineEls.length = 0
  nextTick(renderCloud)
}

const refreshNames = () => {
  if (loading.value || !periodPoints.value.length) return
  sampleWords()
}

const selectDynasty = (d) => {
  const y = SAMPLE_YEARS[d.name] ?? Math.round((d.start + d.end) / 2)
  year.value = Math.max(YEAR_MIN, Math.min(YEAR_MAX, y))
}

/* ---------------- 3D 球面几何 ---------------- */
let spherePoints = []

const buildGeometry = (n) => {
  const GOLDEN = Math.PI * (3 - Math.sqrt(5))
  spherePoints = []
  const total = Math.max(1, n)
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, total - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = GOLDEN * i
    spherePoints.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r })
  }
  const edgeMap = new Map()
  for (let i = 0; i < n; i++) {
    const dists = []
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      const dx = spherePoints[i].x - spherePoints[j].x
      const dy = spherePoints[i].y - spherePoints[j].y
      const dz = spherePoints[i].z - spherePoints[j].z
      dists.push({ j, d: dx * dx + dy * dy + dz * dz })
    }
    dists.sort((a, b) => a.d - b.d).slice(0, 2).forEach(({ j }) => {
      const a = Math.min(i, j)
      const b = Math.max(i, j)
      edgeMap.set(`${a}-${b}`, { a, b, k: `${a}-${b}` })
    })
  }
  edges.value = [...edgeMap.values()]
  lineEls.length = 0
}

/* ---------------- 渲染 ---------------- */
const stageEl = ref(null)
const wordEls = []
const lineEls = []
const setWordRef = (el, idx) => { if (el) wordEls[idx] = el }
const setLineRef = (el, idx) => { if (el) lineEls[idx] = el }

const rot = { x: 0.18, y: 0, vy: 0.0032, vx: 0.0006 }
let rafId = 0
let lastTime = 0
let dragging = false
let dragX = 0
let dragY = 0
let movedDuringDrag = false
let pointerId = null

const project = (p, cx, cy, R) => {
  const cyaw = Math.cos(rot.y)
  const syaw = Math.sin(rot.y)
  const cpitch = Math.cos(rot.x)
  const spitch = Math.sin(rot.x)
  const x1 = p.x * cyaw - p.z * syaw
  const z1 = p.x * syaw + p.z * cyaw
  const y1 = p.y * cpitch - z1 * spitch
  const z2 = p.y * spitch + z1 * cpitch
  const depth = (z2 + 1) / 2
  const scale = 0.55 + depth * 0.75
  return {
    x: cx + x1 * R * scale,
    y: cy + y1 * R * scale,
    depth,
    scale
  }
}

const renderCloud = () => {
  const stage = stageEl.value
  if (!stage) return
  const w = stage.clientWidth
  const h = stage.clientHeight
  if (!w || !h) return
  const cx = w / 2
  const cy = h / 2
  const R = Math.min(w, h) * 0.38

  const projected = spherePoints.map((p) => project(p, cx, cy, R))

  words.value.forEach((word, idx) => {
    const node = wordEls[idx]
    if (!node) return
    const proj = projected[idx]
    if (!proj) return
    const base = word.name.length > 8 ? 12 : word.name.length > 5 ? 14 : 17
    const fontSize = Math.max(8, base * (0.62 + proj.depth * 0.62))
    node.style.transform = `translate(${proj.x.toFixed(1)}px, ${proj.y.toFixed(1)}px) translate(-50%, -50%) scale(${proj.scale.toFixed(3)})`
    node.style.fontSize = `${fontSize.toFixed(1)}px`
    node.style.opacity = `${(0.2 + proj.depth * 0.8).toFixed(3)}`
    node.style.zIndex = String(Math.round(proj.depth * 100))
    const isSelected = selectedKey.value === word.key
    node.style.color = isSelected ? '#ffd487' : word.accent ? '#e2b56f' : '#f6ecd6'
    node.style.textShadow = proj.depth > 0.72
      ? `0 0 ${(proj.depth * 18).toFixed(0)}px rgba(233, 184, 101, ${((proj.depth - 0.55) * 0.6).toFixed(2)})`
      : 'none'
  })

  const svg = stage.querySelector('.hc-lines')
  if (svg) svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  edges.value.forEach((edge, idx) => {
    const line = lineEls[idx]
    if (!line) return
    const a = projected[edge.a]
    const b = projected[edge.b]
    if (!a || !b) return
    line.setAttribute('x1', a.x.toFixed(1))
    line.setAttribute('y1', a.y.toFixed(1))
    line.setAttribute('x2', b.x.toFixed(1))
    line.setAttribute('y2', b.y.toFixed(1))
    line.setAttribute('stroke', '#f1e2be')
    line.setAttribute('stroke-width', '1')
    line.setAttribute('opacity', (0.04 + Math.min(a.depth, b.depth) * 0.26).toFixed(3))
  })
}

const tick = (time) => {
  if (!props.visible) return
  const dt = lastTime ? Math.min(40, time - lastTime) : 16
  lastTime = time
  if (!dragging) {
    rot.y += rot.vy * (dt / 16)
    rot.x += rot.vx * (dt / 16)
  }
  if (rot.x > 0.75) rot.x = 0.75
  if (rot.x < -0.75) rot.x = -0.75
  renderCloud()
  rafId = requestAnimationFrame(tick)
}

const startLoop = () => {
  lastTime = 0
  if (!rafId) rafId = requestAnimationFrame(tick)
}
const stopLoop = () => {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

const onPointerDown = (event) => {
  dragging = true
  movedDuringDrag = false
  dragX = event.clientX
  dragY = event.clientY
  pointerId = event.pointerId
  event.currentTarget.setPointerCapture?.(event.pointerId)
}
const onPointerMove = (event) => {
  if (!dragging) return
  const dx = event.clientX - dragX
  const dy = event.clientY - dragY
  if (Math.abs(dx) + Math.abs(dy) > 3) movedDuringDrag = true
  rot.y += dx * 0.007
  rot.x += dy * 0.005
  dragX = event.clientX
  dragY = event.clientY
}
const onPointerUp = (event) => {
  if (!dragging) return
  dragging = false
  if (pointerId !== null) {
    event?.currentTarget?.releasePointerCapture?.(pointerId)
    pointerId = null
  }
}

const onWordClick = (word) => {
  if (movedDuringDrag) return
  if (selectedKey.value === word.key) {
    selectedKey.value = ''
    selectedWord.value = null
    return
  }
  selectedKey.value = word.key
  selectedWord.value = word
}

const close = () => {
  emit('update:visible', false)
}

/* ---------------- 生命周期 ---------------- */
watch(() => props.visible, (visible) => {
  if (visible) {
    startLoop()
    loadPeriod(currentPeriod.value)
  } else {
    stopLoop()
    selectedWord.value = null
    selectedKey.value = ''
  }
}, { immediate: true })

watch(currentPeriod, (period) => {
  if (props.visible) loadPeriod(period)
})

onBeforeUnmount(stopLoop)
</script>

<style scoped>
.hc-mask {
  position: fixed;
  inset: 0;
  z-index: 95;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3vh 3vw;
  background: rgba(16, 22, 19, 0.78);
  backdrop-filter: blur(4px);
}

.hc-modal {
  width: min(1360px, 96vw);
  height: 92vh;
  display: flex;
  flex-direction: column;
  background: #fbf6e9;
  border: 1px solid #cdb68c;
  border-radius: 2px;
  box-shadow: 0 30px 80px -40px rgba(0, 0, 0, 0.7);
  overflow: hidden;
}

.hc-head {
  flex-shrink: 0;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  background: linear-gradient(180deg, #2b3c34, #1e2a24);
  border-bottom: 2px solid #a9873f;
}

.hc-title {
  display: flex;
  align-items: baseline;
  gap: 14px;
  font-family: var(--serif);
  font-size: 18px;
  letter-spacing: 0.2em;
  color: #f2e7ce;
}

.hc-title span {
  font-family: var(--sans);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: #bda67f;
}

.hc-actions { display: flex; align-items: center; gap: 10px; }

.hc-btn {
  height: 28px;
  padding: 0 14px;
  border: 1px solid #c9a86a;
  border-radius: 2px;
  background: rgba(162, 67, 43, 0.5);
  color: #fdf3e2;
  font-size: 11.5px;
  letter-spacing: 0.12em;
  cursor: pointer;
  transition: background 0.2s;
}

.hc-btn:hover:not(:disabled) { background: #a2432b; }
.hc-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.hc-close {
  width: 26px;
  height: 26px;
  border: 1px solid transparent;
  border-radius: 2px;
  background: none;
  color: #c8b48c;
  font-size: 14px;
  cursor: pointer;
}

.hc-close:hover { color: #e9cc90; border-color: #a9873f; }

.hc-timeline {
  flex-shrink: 0;
  padding: 12px 22px 8px;
  border-bottom: 1px solid #e0cfae;
  background: linear-gradient(180deg, #fdf9ee, #f6efdd);
}

.hc-year {
  display: flex;
  align-items: baseline;
  gap: 14px;
}

.hc-year b {
  font-family: var(--serif);
  font-size: 22px;
  letter-spacing: 0.06em;
  color: #3b2a18;
}

.hc-year span {
  font-size: 11.5px;
  letter-spacing: 0.04em;
  color: #8d7a5f;
}

.hc-slider-wrap {
  position: relative;
  height: 40px;
  margin-top: 6px;
}

.hc-track {
  position: absolute;
  left: 0;
  right: 0;
  top: 14px;
  height: 4px;
  border-radius: 2px;
  background: linear-gradient(90deg, #d8c4a0, #b0894a);
}

.hc-mark {
  position: absolute;
  top: -6px;
  transform: translateX(-50%);
  text-align: center;
}

.hc-mark i {
  display: block;
  width: 1px;
  height: 8px;
  margin: 0 auto 4px;
  background: #a98f63;
}

.hc-mark em {
  font-style: normal;
  font-size: 9px;
  color: #8d7a5f;
  white-space: nowrap;
}

.hc-thumb {
  position: absolute;
  top: -3px;
  width: 10px;
  height: 10px;
  margin-left: -5px;
  border-radius: 50%;
  background: #a2432b;
  border: 2px solid #fbf6e9;
  box-shadow: 0 0 0 2px rgba(162, 67, 43, 0.25);
  pointer-events: none;
}

.hc-range {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 26px;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.hc-dynasties {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  padding: 4px 0 2px;
  scrollbar-width: none;
}

.hc-dynasties::-webkit-scrollbar { display: none; }

.hc-dynasties button {
  flex-shrink: 0;
  padding: 4px 9px;
  border: 1px solid #e0cfae;
  border-radius: 2px;
  background: #fffdf5;
  color: #5f4c35;
  font-family: var(--serif);
  font-size: 11.5px;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background 0.18s, color 0.18s, border-color 0.18s;
}

.hc-dynasties button:hover { border-color: #a2432b; color: #a2432b; }
.hc-dynasties button.active { background: #a2432b; border-color: #a2432b; color: #fdf3e2; }

.hc-body {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 272px;
}

.hc-cloud {
  position: relative;
  overflow: hidden;
  cursor: grab;
  touch-action: none;
  user-select: none;
  background:
    radial-gradient(circle at 50% 42%, #31483f 0%, #1a2722 62%, #131d19 100%);
}

.hc-cloud:active { cursor: grabbing; }

.hc-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.hc-word {
  position: absolute;
  left: 0;
  top: 0;
  white-space: nowrap;
  font-family: var(--serif);
  letter-spacing: 0.04em;
  color: #f6ecd6;
  cursor: pointer;
  will-change: transform, font-size, opacity;
  transition: color 0.2s;
}

.hc-word:hover { color: #ffd487; }

.hc-loading {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #f4ead2;
  letter-spacing: 0.06em;
}

.hc-loading span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #e2b56f;
  animation: hc-pulse 1.2s infinite;
}

@keyframes hc-pulse {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1); }
}

.hc-hint {
  position: absolute;
  right: 16px;
  bottom: 12px;
  margin: 0;
  font-size: 10px;
  letter-spacing: 0.08em;
  color: rgba(244, 234, 210, 0.5);
  pointer-events: none;
}

.hc-detail {
  position: absolute;
  left: 16px;
  bottom: 40px;
  width: 250px;
  max-width: calc(100% - 32px);
  padding: 10px 14px 10px 12px;
  background: rgba(251, 246, 233, 0.96);
  border-left: 2px solid #a2432b;
  box-shadow: 0 14px 34px -22px rgba(0, 0, 0, 0.8);
  color: #4d3d2b;
}

.hc-detail-photo {
  display: block;
  width: 100%;
  height: 104px;
  margin-bottom: 5px;
  object-fit: cover;
  border: 1px solid rgba(170, 145, 104, 0.45);
  filter: sepia(0.28) saturate(0.64) contrast(1.05) brightness(0.86);
}

.hc-detail-credit {
  display: block;
  margin-bottom: 7px;
  font-size: 9px;
  line-height: 1.5;
  color: #8d7a5f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hc-detail b {
  display: block;
  margin-bottom: 4px;
  font-family: var(--serif);
  font-size: 14px;
  letter-spacing: 0.06em;
  color: #3b2a18;
}

.hc-detail p {
  margin: 2px 0;
  font-size: 10.5px;
  line-height: 1.6;
  color: #6b5740;
}

.hc-detail-close {
  position: absolute;
  top: 6px;
  right: 8px;
  border: 0;
  background: none;
  color: #8d7a5f;
  cursor: pointer;
}

.hc-side {
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 12px 14px 10px;
  border-left: 1px solid #e0cfae;
  background: #fbf6e9;
}

.hc-side-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid #e0cfae;
  font-family: var(--serif);
  font-size: 13px;
  letter-spacing: 0.1em;
  color: #3b2a18;
}

.hc-side-head span { font-family: var(--sans); font-size: 11px; color: #a2432b; letter-spacing: 0; }

.hc-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  list-style: none;
  margin: 8px 0 0;
  padding: 0 2px 0 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.hc-list li {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 4px;
  border-bottom: 1px dashed #eaddc4;
  font-size: 11px;
  color: #4d3d2b;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.hc-list li:hover,
.hc-list li.selected { background: rgba(162, 67, 43, 0.08); color: #a2432b; }

.hc-list li i { width: 5px; height: 5px; flex-shrink: 0; border-radius: 50%; background: #b0894a; }

.hc-list .name { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.hc-list .meta { flex-shrink: 0; font-size: 10px; color: #8d7a5f; }

.hc-side-note {
  margin: 8px 0 0;
  padding-top: 8px;
  border-top: 1px solid #e0cfae;
  font-size: 10px;
  line-height: 1.7;
  color: #8d7a5f;
}

@media (max-width: 1080px) {
  .hc-body { grid-template-columns: minmax(0, 1fr) 220px; }
  .hc-title span { display: none; }
}

@media (max-width: 860px) {
  .hc-body { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) 190px; }
  .hc-side { border-left: 0; border-top: 1px solid #e0cfae; }
  .hc-side-note { display: none; }
}
</style>
