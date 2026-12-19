<template>
  <div class="map-shell" :class="{ compact, expanded, 'is-cluster': clusterMode }">
    <div ref="chartContainer" class="chart-canvas"></div>

    <!-- 朝代轴 -->
    <div v-if="!clusterMode" class="era-strip">
      <button
        v-for="(label, idx) in periodLabels"
        :key="label"
        type="button"
        :class="['era-chip', { active: selectedCode === idx }]"
        @click="selectPeriod(idx)"
      >{{ label }}</button>
    </div>

    <!-- 视图切换 / 重置 / 分省统计 -->
    <div class="map-tools">
      <button
        v-if="expanded && !clusterMode"
        class="tool-text"
        :class="{ active: provincePanelVisible }"
        title="按省份查看当前朝代遗产点"
        @click="toggleProvincePanel"
      >分省</button>
      <div class="segmented">
        <button :class="['seg-btn', { active: !clusterMode }]" @click="setViewMode('dynasty')">朝代</button>
        <button :class="['seg-btn', { active: clusterMode }]" @click="setViewMode('cluster')">聚类</button>
      </div>
      <button class="tool-icon" title="重置视角" @click="resetView">⟲</button>
    </div>

    <!-- 聚类图例：放大视图 -->
    <aside v-if="clusterMode && expanded" class="cluster-panel">
      <header class="cp-head">
        <span>聚类图例</span>
        <span class="cp-k">{{ clusterNames.length > 1 ? clusterNames.length - 1 : 0 }} 簇</span>
      </header>
      <div class="cp-list">
        <div v-for="(color, name) in clusterColorMap" :key="name" class="cp-item">
          <i :style="{ backgroundColor: color }"></i>
          <span :title="name">{{ name }}</span>
        </div>
      </div>
      <div class="cp-metrics">
        <span v-for="metric in reportMetrics" :key="metric.label">
          {{ metric.label }}<b>{{ metric.value }}</b>
        </span>
      </div>
      <div class="cp-weights">
        <span v-for="feature in topFeatureWeights" :key="feature.name">
          {{ feature.name }} {{ (feature.weight * 100).toFixed(0) }}%
        </span>
      </div>
      <div class="cp-foot">
        <select v-model="selectedEvolutionCluster" @change="onClusterChange">
          <option v-for="name in clusterNames" :key="name" :value="name">
            {{ name === '__ALL__' ? '全部聚类' : name }}
          </option>
        </select>
        <button class="cp-evo" @click="showEvolutionModal = true">时空演化 →</button>
      </div>
    </aside>

    <!-- 聚类图例：卡片模式 -->
    <div v-if="clusterMode && compact" class="legend-strip">
      <button class="ls-arrow" type="button" title="上一组" @click.stop="legendPrev">‹</button>
      <span v-for="[name, color] in visibleLegend" :key="name" class="ls-item">
        <i :style="{ backgroundColor: color }"></i>{{ shortCluster(name) }}
      </span>
      <button class="ls-arrow" type="button" title="下一组" @click.stop="legendNext">›</button>
    </div>

    <!-- 审图号：左下角 -->
    <div class="map-attribution">审图号 GS(2019)1822号</div>

    <!-- 省份统计 -->
    <div v-if="provinceTipVisible" class="map-tip" :style="provinceTipStyle">
      <div class="tip-head">{{ provinceTipData.name }}</div>
      <div class="tip-row"><span>{{ clusterMode ? '文保总数' : currentPeriodLabel }}</span><b>{{ provinceTipData.count }}</b></div>
      <button class="tip-close" @click.stop="provinceTipVisible = false">✕</button>
    </div>

    <!-- 遗产点详情 -->
    <div v-if="heritageTipVisible" class="map-tip" :style="heritageTipStyle">
      <div class="tip-head">{{ heritageTipData.name }}</div>
      <div class="tip-row"><span>时代</span><b>{{ heritageTipData.period }}</b></div>
      <div class="tip-row"><span>省级政区</span><b>{{ heritageTipData.province }}</b></div>
      <div v-if="heritageTipData.clusterName" class="tip-row">
        <span>所属聚类</span><b>{{ heritageTipData.clusterName }}</b>
      </div>
      <button class="tip-close" @click.stop="heritageTipVisible = false">✕</button>
    </div>

    <!-- 分省统计（当前朝代） -->
    <aside v-if="provincePanelVisible && !clusterMode && expanded" class="province-panel">
      <header class="pp-head">
        <span>{{ currentPeriodLabel }}---分省</span>
        <b>{{ provinceTotal }} 处</b>
      </header>
      <button type="button" class="pp-all" :class="{ active: !selectedProvince }" @click="selectProvince('')">全部省份</button>
      <div class="pp-list">
        <button
          v-for="item in provinceStats"
          :key="item.name"
          type="button"
          class="pp-item"
          :class="{ active: selectedProvince === item.name }"
          @click="selectProvince(item.name)"
        >
          <span class="pp-name" :title="item.name">{{ item.short }}</span>
          <span class="pp-bar"><i :style="{ width: item.percent + '%' }"></i></span>
          <span class="pp-count">{{ item.count }}</span>
        </button>
      </div>
      <p class="pp-note">点击省份高亮该省遗产点</p>
    </aside>

    <!-- 时空演化 -->
    <Teleport to="body">
      <div v-if="showEvolutionModal" class="evo-mask" @click.self="showEvolutionModal = false">
        <div class="evo-modal">
          <header class="evo-head">
            <div class="evo-title">时空演化分析<span>逐朝代加权 K-Means++---β = 3</span></div>
            <button class="icon-btn" title="关闭" @click="showEvolutionModal = false">✕</button>
          </header>
          <div class="evo-body">
            <div class="evo-meta">
              <span v-if="evolution">{{ evolution.dynasties?.length || 0 }} 个朝代---目标 k = {{ evolution.k }}---{{ evolution.totalSites }} 处样本</span>
              <span v-if="evolutionLoading" class="evo-loading">演化链计算中…</span>
            </div>
            <div ref="evolutionChartRef" class="evo-chart"></div>
            <div v-if="evolution?.insights?.length" class="evo-insights">
              <p v-for="(insight, index) in evolution.insights" :key="index">{{ insight }}</p>
            </div>
            <div v-if="evolutionChains.length" class="evo-chains">
              <article v-for="chain in evolutionChains" :key="chain.clusterId" class="evo-chain">
                <div class="chain-main">
                  <span class="chain-name" :title="chain.clusterName">{{ chain.clusterName }}</span>
                  <span class="chain-meta">{{ chain.span }}---{{ chain.totalSites }} 处---迁移 {{ Math.round(chain.migrationKm) }} km</span>
                </div>
                <span class="chain-trend" :class="trendClass(chain.trend)">{{ chain.trend }}</span>
              </article>
            </div>
            <p class="evo-note">按起始时代归档---逐朝代聚类后以质心距离（≤ 500 km）匹配演化链</p>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import 'echarts-gl'
import chinaJson from './js/china.json'
import { fetchByPeriod, fetchClusteringReport, fetchEnhancedClusters, fetchEvolution } from '../api'

const props = defineProps({
  compact: { type: Boolean, default: false },
  expanded: { type: Boolean, default: false }
})

/* ---------------- 常量 ---------------- */
const CLUSTER_K = 18
const EVOLUTION_K = 4
const MAX_DISPLAY_POINTS = 300
const PERIODS = [
      '旧石器时代', '新石器时代', '夏', '商', '西周春秋', '战国', '秦', '汉',
  '三国', '晋', '南北朝', '隋', '唐', '五代', '宋', '辽', '金', '元', '明', '清'
]
const CLUSTER_PALETTE = [
  '#8C6239', '#4E6E5D', '#9C4A32', '#5A6B7B', '#B0894E', '#6E5A73',
  '#7A7B4F', '#A65E4A', '#3F5E63', '#8E6E8A', '#9B7B5A', '#556B4F',
  '#7C5B4E', '#5F7285', '#A87443', '#4F5F55', '#8A5B63', '#6B6A4A'
]
const MARKER_ALTITUDE = 1
const markerSizes = () => (
  props.expanded
    ? { ring: 9, dot: 4 }
    : { ring: 6.5, dot: 3 }
)

/**
 * 伪 3D 标点：外层细环 + 内层实心圆点，两层都贴在 geo3D 上方，
 * 以 2D 符号精灵绘制，保持正视镜头时的“圆圈嵌入地图”效果。
 */
const buildMarkerLayers = (points, colorFor, opacityFor = () => 1) => {
  const ring = []
  const dot = []
  points.forEach((point) => {
    const opacity = opacityFor(point)
    const shared = {
      name: point.name,
      period: point.period,
      province: point.province,
      clusterName: point.clusterName,
      value: [point.lng, point.lat, MARKER_ALTITUDE]
    }
    ring.push({
      ...shared,
      itemStyle: {
        opacity: opacity * 0.58
      }
    })
    dot.push({
      ...shared,
      itemStyle: {
        color: colorFor(point),
        opacity,
        borderColor: '#fffdf5',
        borderWidth: 0.7
      }
    })
  })
  return { ring, dot }
}

const markerSeries = (ringData, dotData) => {
  const sizes = markerSizes()
  return [
    {
      id: 'marker-ring',
      type: 'scatter3D',
      coordinateSystem: 'geo3D',
      symbol: 'circle',
      symbolSize: sizes.ring,
      data: ringData,
      silent: false,
      label: { show: false },
      itemStyle: {
        color: 'rgba(255,247,228,0.02)',
        borderColor: '#e2b56f',
        borderWidth: 1
      },
      emphasis: { itemStyle: { borderColor: '#e2b56f', opacity: 1 } }
    },
    {
      id: 'marker-dot',
      type: 'scatter3D',
      coordinateSystem: 'geo3D',
      symbol: 'circle',
      symbolSize: sizes.dot,
      data: dotData,
      silent: false,
      label: { show: false },
      emphasis: { itemStyle: { color: '#a2432b', opacity: 1 } }
    },
    {
      id: 'marker-alt-anchor',
      type: 'scatter3D',
      coordinateSystem: 'geo3D',
      symbol: 'circle',
      symbolSize: 0,
      silent: true,
      label: { show: false },
      tooltip: { show: false },
      itemStyle: { opacity: 0 },
      data: [{ value: [110, 35, 0] }, { value: [110, 35, 1] }]
    }
  ]
}

/* ---------------- 状态 ---------------- */
const chartContainer = ref(null)
let chart = null
let isChartInitialized = false
let resizeObserver = null

const periodLabels = PERIODS
const selectedCode = ref(18)
const clusterMode = ref(false)
const loading = ref(false)
let cachedClusterPoints = null

const INIT_VIEW = computed(() => (
  props.expanded
    ? { distance: clusterMode.value ? 84 : 78, alpha: 22, beta: 10 }
    : { distance: 80, alpha: 22, beta: 10 }
))
let lastDistance = ref(INIT_VIEW.value.distance)

const currentPointsData = ref([])
const fullPointsData = ref([])
const provincePanelVisible = ref(false)
const selectedProvince = ref('')
const heritageTipVisible = ref(false)
const heritageTipData = ref({ name: '', period: '', province: '', clusterName: '' })
const heritageTipStyle = ref({ left: '0px', top: '0px' })
const provinceTipVisible = ref(false)
const provinceTipData = ref({ name: '', count: 0 })
const provinceTipStyle = ref({ left: '0px', top: '0px' })

const clusterNames = ref([])
const clusterColorMap = ref({})
const selectedEvolutionCluster = ref('__ALL__')
const getClusterColor = (name) => clusterColorMap.value[name] || '#9a8f80'
const shortCluster = (name) => name.replace(/-/g, '---')
const legendItems = computed(() => Object.entries(clusterColorMap.value))
const LEGEND_WINDOW = 8
const legendStart = ref(0)
const visibleLegend = computed(() => {
  const items = legendItems.value
  if (!items.length) return []
  return Array.from({ length: Math.min(LEGEND_WINDOW, items.length) }, (_, i) => items[(legendStart.value + i) % items.length])
})
const legendPrev = () => { legendStart.value = (legendStart.value - 2 + legendItems.value.length) % legendItems.value.length }
const legendNext = () => { legendStart.value = (legendStart.value + 2) % legendItems.value.length }

const clusterReport = ref(null)
const evolution = ref(null)
const evolutionLoading = ref(false)
const reportLoading = ref(false)

const currentPeriodLabel = computed(() => periodLabels[selectedCode.value] || '明')

/* ---------------- 分省统计 ---------------- */
const shortProvince = (name) => name
  .replace(/维吾尔自治区$/, '')
  .replace(/壮族自治区$/, '')
  .replace(/回族自治区$/, '')
  .replace(/特别行政区$/, '')
  .replace(/自治区$/, '')
  .replace(/[省市]$/, '')

const provinceStats = computed(() => {
  const groups = new Map()
  for (const point of fullPointsData.value) {
    const name = point.province || '未知政区'
    groups.set(name, (groups.get(name) || 0) + 1)
  }
  const list = [...groups.entries()]
    .map(([name, count]) => ({ name, count, short: shortProvince(name) }))
    .sort((a, b) => b.count - a.count)
  const max = list[0]?.count || 1
  return list.map((item) => ({ ...item, percent: Math.max(3, (item.count / max) * 100) }))
})
const provinceTotal = computed(() => provinceStats.value.reduce((sum, item) => sum + item.count, 0))

const toggleProvincePanel = () => {
  provincePanelVisible.value = !provincePanelVisible.value
  if (!provincePanelVisible.value && selectedProvince.value) {
    selectedProvince.value = ''
    applyProvinceHighlight()
  }
}

const selectProvince = (name) => {
  selectedProvince.value = selectedProvince.value === name ? '' : name
  applyProvinceHighlight()
}

const showHeritageTip = (data, event) => {
  heritageTipData.value = {
    name: data.name || '未命名遗产',
    period: data.period || '年代未知',
    province: data.province || '未知政区',
    clusterName: data.clusterName || ''
  }
  heritageTipStyle.value = event
    ? { left: `${event.clientX + 14}px`, top: `${event.clientY - 30}px` }
    : { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
  heritageTipVisible.value = true
  setTimeout(() => { heritageTipVisible.value = false }, 5000)
}

const showProvinceTip = (name, event) => {
  const count = fullPointsData.value.filter((p) => String(p.province || '').includes(name)).length
  provinceTipData.value = { name, count }
  provinceTipStyle.value = event
    ? { left: `${event.clientX + 14}px`, top: `${event.clientY - 30}px` }
    : { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
  provinceTipVisible.value = true
  setTimeout(() => { provinceTipVisible.value = false }, 5000)
}

const applyProvinceHighlight = () => {
  if (!chart || chart.isDisposed?.() || clusterMode.value) return
  const selected = selectedProvince.value
  const color = eraColor(currentPeriodLabel.value)
  const { ring, dot } = buildMarkerLayers(
    currentPointsData.value,
    () => color,
    (point) => (selected ? (point.province === selected ? 1 : 0.24) : 1)
  )
  chart.setOption({
    series: [
      { id: 'marker-ring', data: ring },
      { id: 'marker-dot', data: dot }
    ]
  })
}

const reportMetrics = computed(() => {
  const metrics = clusterReport.value?.metrics
  if (!metrics) return []
  return [
    { label: '轮廓系数', value: Number(metrics.silhouette || 0).toFixed(3) },
    { label: 'DBI', value: Number(metrics.daviesBouldin || 0).toFixed(3) },
    { label: '簇数', value: clusterReport.value.clusters?.length || 0 }
  ]
})
const topFeatureWeights = computed(() => (clusterReport.value?.featureWeights || []).slice(0, 4))
const evolutionChains = computed(() => (evolution.value?.clusters || []).slice(0, 6))

const trendClass = (trend) => {
  if (trend === '空间迁移') return 'move'
  if (trend === '兴起') return 'rise'
  if (trend === '衰退') return 'fall'
  if (trend === '断续延续') return 'gap'
  return 'stable'
}

/* ---------------- 地图注册 ---------------- */
const chinaFeatures = (chinaJson.features || []).map((feature) => {
  const name = feature.properties && feature.properties.name
  if (name) return feature
  return { ...feature, properties: { ...(feature.properties || {}), name: '南海诸岛' } }
})
if (!echarts.getMap('china')) {
  try {
    echarts.registerMap('china', { ...chinaJson, features: chinaFeatures })
  } catch (error) {
    console.error('地图注册失败', error)
  }
}

/* ---------------- 工具 ---------------- */
const samplePoints = (points, max) => {
  if (points.length <= max) return points
  const step = points.length / max
  const sampled = []
  for (let i = 0; i < max; i++) sampled.push(points[Math.floor(i * step)])
  return sampled
}

const mixHex = (from, to, ratio) => {
  const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const [r1, g1, b1] = parse(from)
  const [r2, g2, b2] = parse(to)
  const mix = (a, b) => Math.round(a + (b - a) * ratio).toString(16).padStart(2, '0')
  return `#${mix(r1, r2)}${mix(g1, g2)}${mix(b1, b2)}`
}
const ERA_COLORS = [
  '#6E4B2A', '#8A5A2B', '#A06A2C', '#8F4A2C', '#A2432B',
  '#7F2F1D', '#5A4A7A', '#B23A2A', '#6E3B5A', '#2F4F6F',
  '#3F5E63', '#2E6B5E', '#C0662F', '#8A5B63', '#2F6B63',
  '#6B5B3A', '#9A5B32', '#4F5F7A', '#B23A2A', '#7F1D1D'
]
const eraColor = (name) => {
  const index = Math.max(0, periodLabels.indexOf(name))
  return ERA_COLORS[index] || '#8A5A2B'
}

const cleanPoint = (point) => {
  const lng = Number(point.lng)
  const lat = Number(point.lat)
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null
  if (lng < 70 || lng > 140 || lat < 0 || lat > 60) return null
  return {
    ...point,
    name: point.name || '未命名遗产',
    period: point.period || '年代未知',
    province: point.province || '未知政区',
    lng,
    lat
  }
}

/* ---------------- 点大小 ---------------- */
let updatePending = false
const updatePointVisuals = () => {
  if (!chart || updatePending || chart.isDisposed?.()) return
  updatePending = true
  requestAnimationFrame(() => {
    updatePending = false
    if (!chart || chart.isDisposed?.()) return
    const sizes = markerSizes()
    chart.setOption({
      series: [
        { id: 'marker-ring', symbolSize: sizes.ring },
        { id: 'marker-dot', symbolSize: sizes.dot }
      ]
    })
  })
}

/* ---------------- 数据 ---------------- */
const fetchAndRender = async (periodName) => {
  if (!chart || chart.isDisposed?.()) return
  loading.value = true
  try {
    let points = await fetchByPeriod(periodName)
    points = points.map(cleanPoint).filter(Boolean)
    fullPointsData.value = points
    currentPointsData.value = samplePoints(points, MAX_DISPLAY_POINTS)

    const color = eraColor(periodName)
    const { ring, dot } = buildMarkerLayers(currentPointsData.value, () => color)
    chart.setOption({ series: markerSeries(ring, dot) }, { replaceMerge: ['series'] })
    updatePointVisuals()
    applyProvinceHighlight()
  } catch (error) {
    console.error('朝代数据加载失败', error)
    if (chart && !chart.isDisposed?.()) chart.setOption({ series: [] }, { replaceMerge: ['series'] })
  } finally {
    loading.value = false
  }
}

const loadClusterData = async () => {
  if (!chart || chart.isDisposed?.()) return
  if (cachedClusterPoints) {
    renderClusterPoints(cachedClusterPoints)
    return
  }
  loading.value = true
  reportLoading.value = !clusterReport.value
  try {
    const [points, report] = await Promise.all([
      fetchEnhancedClusters(CLUSTER_K),
      clusterReport.value ? Promise.resolve(clusterReport.value) : fetchClusteringReport(CLUSTER_K)
    ])
    clusterReport.value = report
    cachedClusterPoints = points.map(cleanPoint).filter(Boolean)
    renderClusterPoints(cachedClusterPoints)
  } catch (error) {
    console.error('聚类数据加载失败', error)
    if (chart && !chart.isDisposed?.()) chart.setOption({ series: [] }, { replaceMerge: ['series'] })
  } finally {
    loading.value = false
    reportLoading.value = false
  }
}

const renderClusterPoints = (points) => {
  if (!chart || chart.isDisposed?.()) return
  fullPointsData.value = points
  const sampled = samplePoints(points, MAX_DISPLAY_POINTS)
  currentPointsData.value = sampled

  const names = clusterReport.value?.clusters?.length
    ? clusterReport.value.clusters.map((cluster) => cluster.clusterName)
    : [...new Set(points.map((p) => p.clusterName).filter(Boolean))]
  const colors = {}
  names.forEach((name, index) => { colors[name] = CLUSTER_PALETTE[index % CLUSTER_PALETTE.length] })
  clusterColorMap.value = colors
  legendStart.value = 0
  clusterNames.value = ['__ALL__', ...names]

  const { ring, dot } = buildMarkerLayers(
    sampled,
    (point) => getClusterColor(point.clusterName),
    () => 0.9
  )
  chart.setOption({ series: markerSeries(ring, dot) }, { replaceMerge: ['series'] })
  updatePointVisuals()
}

const updateClusterHighlight = () => {
  if (!chart || chart.isDisposed?.() || !clusterMode.value) return
  const selected = selectedEvolutionCluster.value
  const { ring, dot } = buildMarkerLayers(
    currentPointsData.value,
    (point) => getClusterColor(point.clusterName),
    (point) => (selected === '__ALL__' ? 0.9 : (point.clusterName === selected ? 1 : 0.28))
  )
  chart.setOption({
    series: [
      { id: 'marker-ring', data: ring },
      { id: 'marker-dot', data: dot }
    ]
  })
}

const onClusterChange = () => updateClusterHighlight()

/* ---------------- 视图切换 ---------------- */
const setViewMode = async (mode) => {
  const enableCluster = mode === 'cluster'
  if (clusterMode.value === enableCluster) return
  clusterMode.value = enableCluster
  if (chart && !chart.isDisposed?.()) chart.setOption({ geo3D: { left: enableCluster ? '2%' : '-4%' } })
  selectedProvince.value = ''
  provincePanelVisible.value = false
  if (props.expanded && chart && !chart.isDisposed?.()) {
  }
  if (enableCluster) {
    await loadClusterData()
    await nextTick()
    updateClusterHighlight()
  } else {
    await fetchAndRender(periodLabels[selectedCode.value])
  }
}

const selectPeriod = async (index) => {
  selectedCode.value = index
  selectedProvince.value = ''
  if (clusterMode.value) {
    clusterMode.value = false
  }
  await fetchAndRender(periodLabels[index])
}

const resetView = () => {
  if (!chart || chart.isDisposed?.()) return
  chart.setOption({ geo3D: { viewControl: { distance: props.expanded ? 78 : 80, alpha: 22, beta: 10 } } })
  if (clusterMode.value) {
    selectedEvolutionCluster.value = '__ALL__'
    updateClusterHighlight()
  }
}

/* ---------------- 图表初始化 ---------------- */
const tooltipStyle = {
  backgroundColor: 'rgba(255, 253, 248, 0.97)',
  borderColor: '#ded3bf',
  borderWidth: 1,
  padding: [10, 12],
  textStyle: { color: '#241f1a', fontSize: 12 },
  extraCssText: 'box-shadow: 0 12px 30px -18px rgba(36,31,26,.55); border-radius: 2px;'
}

const initChart = () => {
  if (!chartContainer.value || isChartInitialized) return
  if (!chartContainer.value.clientWidth || !chartContainer.value.clientHeight) {
    setTimeout(initChart, 80)
    return
  }
  if (chart && !chart.isDisposed?.()) {
    chart.off('click')
    chart.dispose()
  }
  chart = echarts.init(chartContainer.value, null, { devicePixelRatio: Math.min(2, window.devicePixelRatio || 1) })

  const view = INIT_VIEW.value
  chart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      ...tooltipStyle,
      formatter: (params) => {
        if (!['scatter3D','bar3D'].includes(params.seriesType) || !params.data) return ''
        const data = params.data
        const provinceCount = fullPointsData.value.filter((p) => p.province === data.province).length
        const clusterLine = clusterMode.value && data.clusterName
          ? `<div class="tip-line"><span>聚类</span><b>${data.clusterName}</b></div>`
          : ''
        const countLabel = clusterMode.value ? '该省总数' : `${currentPeriodLabel.value}---该省`
        return `<div class="tip-box"><div class="tip-title">${data.name}</div>
          <div class="tip-line"><span>时代</span><b>${data.period || '—'}</b></div>
          <div class="tip-line"><span>政区</span><b>${data.province || '—'}</b></div>
          <div class="tip-line"><span>${countLabel}</span><b>${provinceCount} 处</b></div>
          ${clusterLine}</div>`
      }
    },
    geo3D: {
      map: 'china',
      shading: 'color',
      regionHeight: 0,
      boxHeight: 0.8,
      left: props.expanded ? (clusterMode.value ? '0%' : '-4%') : '-4%',
      top: props.expanded ? '-12%' : '-4%',
      label: {
        show: props.expanded,
        color: '#5b4934',
        fontSize: 11,
        fontWeight: 600,
        fontFamily: 'Songti SC, SimSun, serif',
        distance: 0,
        textBorderColor: 'rgba(251,246,233,0.95)',
        textBorderWidth: 3
      },
      itemStyle: { color: '#dcc7a1', areaColor: '#dcc7a1', borderColor: '#a98f63', borderWidth: 0.8, opacity: 1 },
      emphasis: {
        label: {
          show: true,
          color: '#a2432b',
          distance: 0,
          fontWeight: 600,
          textBorderColor: 'rgba(251,246,233,0.95)',
          textBorderWidth: 3
        },
        itemStyle: { color: '#e8d6ae', areaColor: '#e8d6ae' }
      },
      regions: [{
        name: '南海诸岛',
        height: 0.05,
        itemStyle: { color: '#e4d4b2', areaColor: '#e4d4b2', borderColor: '#b39a6e', borderWidth: 0.6, opacity: 1 },
        label: { show: false }
      }],
      light: { main: { intensity: 0.92, shadow: false }, ambient: { intensity: 0.55 } },
      viewControl: {
        distance: props.expanded ? 74 : 75,
        alpha: 22,
        beta: 10,
        minDistance: 32,
        maxDistance: 200,
        animation: false,
        rotateSensitivity: 0.5,
        zoomSensitivity: 0.6,
        panSensitivity: 0.4
      },
      postEffect: { enable: false },
      temporalSuperSampling: { enable: false }
    },
    series: markerSeries([], [])
  })

  isChartInitialized = true
}

const setupResize = () => {
  if (!chartContainer.value) return
  if (window.ResizeObserver) {
    resizeObserver = new ResizeObserver(() => {
      if (chart && !chart.isDisposed?.()) chart.resize()
      if (evolutionChart && !evolutionChart.isDisposed?.()) evolutionChart.resize()
    })
    resizeObserver.observe(chartContainer.value)
  }
}

/* ---------------- 演化图 ---------------- */
const showEvolutionModal = ref(false)
const evolutionChartRef = ref(null)
let evolutionChart = null

const drawEvolutionChart = () => {
  if (!evolutionChartRef.value) return
  if (evolutionChart) evolutionChart.dispose()
  evolutionChart = echarts.init(evolutionChartRef.value)
  const report = evolution.value
  if (!report) return
  const dynasties = report.dynasties || []
  const series = (report.clusters || []).slice(0, 8).map((chain) => {
    const counts = {}
    for (const snapshot of chain.dynastySnapshots || []) counts[snapshot.dynasty] = snapshot.memberCount
    return {
      name: chain.clusterName,
      type: 'line',
      stack: 'total',
      smooth: 0.3,
      symbolSize: 3,
      lineStyle: { width: 1 },
      areaStyle: { opacity: 0.35 },
      emphasis: { focus: 'series' },
      data: dynasties.map((dynasty) => counts[dynasty] || 0)
    }
  })
  evolutionChart.setOption({
    tooltip: { trigger: 'axis', confine: true, ...tooltipStyle },
    legend: {
      top: 0,
      left: 'center',
      type: 'scroll',
      width: '92%',
      itemWidth: 9,
      itemHeight: 9,
      itemGap: 10,
      textStyle: { color: '#54483c', fontSize: 10 }
    },
    grid: { left: 44, right: 16, top: 48, bottom: 44 },
    color: CLUSTER_PALETTE,
    xAxis: {
      type: 'category',
      data: dynasties,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#ded3bf' } },
      axisLabel: { rotate: 42, interval: 0, fontSize: 9, color: '#6f6355', margin: 8 }
    },
    yAxis: {
      type: 'value',
      name: '遗产点',
      nameTextStyle: { fontSize: 10, color: '#9a8f80' },
      axisLabel: { fontSize: 10, color: '#9a8f80' },
      splitLine: { lineStyle: { color: 'rgba(154,143,128,0.18)', type: 'dashed' } }
    },
    series
  })
}

const loadEvolution = async () => {
  if (!evolution.value) {
    if (evolutionLoading.value) return
    evolutionLoading.value = true
    try {
      evolution.value = await fetchEvolution(EVOLUTION_K)
    } catch (error) {
      console.error('演化数据加载失败', error)
    } finally {
      evolutionLoading.value = false
    }
  }
  await nextTick()
  drawEvolutionChart()
}

watch(showEvolutionModal, (visible) => {
  if (visible) {
    loadEvolution()
  } else if (evolutionChart) {
    evolutionChart.dispose()
    evolutionChart = null
  }
})

/* ---------------- 生命周期 ---------------- */
onMounted(async () => {
  initChart()
  setupResize()
  await fetchAndRender(periodLabels[selectedCode.value])
})

onBeforeUnmount(() => {
  if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null }
  if (evolutionChart) { evolutionChart.dispose(); evolutionChart = null }
  if (chart && !chart.isDisposed?.()) {
    chart.off('click')
    chart.clear()
    chart.dispose()
    chart = null
  }
  isChartInitialized = false
})
</script>

<style scoped>
.map-shell {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  background: transparent;
}

.chart-canvas {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
  min-height: 0;
}

.map-shell.expanded::before {
  content: '';
  position: absolute;
  inset: 44px 8px 8px;
  z-index: 3;
  border: 1px solid rgba(169, 135, 63, 0.4);
  box-shadow: inset 0 0 0 3px rgba(251, 246, 233, 0.5), inset 0 0 0 4px rgba(169, 135, 63, 0.16);
  pointer-events: none;
}

.map-shell.expanded::after {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 8px;
  height: 30%;
  z-index: 0;
  background: url('../assets/mountains.svg') bottom / 100% 100% no-repeat;
  opacity: 0.1;
  pointer-events: none;
}

/* ---------------- 朝代轴 ---------------- */
.era-strip {
  position: absolute;
  top: 2px;
  left: 2px;
  right: 128px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 1px;
  row-gap: 1px;
  overflow: visible;
  scrollbar-width: none;
  padding: 2px 0;
  z-index: 6;
}

/* 放大视图多一个「分省」按钮，给工具栏留出完整空间，避免压住朝代按钮 */
.map-shell.expanded .era-strip { right: 178px; }

.era-strip::-webkit-scrollbar { display: none; }

.era-chip {
  flex-shrink: 0;
  border: 0;
  background: none;
  padding: 3px 4px;
  font-size: 9.5px;
  letter-spacing: 0.04em;
  color: var(--ink-3);
  cursor: pointer;
  border-radius: 2px;
  transition: background 0.18s, color 0.18s;
  white-space: nowrap;
}

.era-chip:hover { background: rgba(162, 67, 43, 0.08); color: var(--seal); }

.era-chip.active {
  background: var(--ink);
  color: #f6f2e8;
}

/* ---------------- 控件 ---------------- */
.map-tools {
  position: absolute;
  top: 2px;
  right: 2px;
  display: flex;
  align-items: center;
  gap: 6px;
  z-index: 8;
}

.segmented {
  display: inline-flex;
  border: 1px solid var(--line);
  border-radius: 2px;
  overflow: hidden;
  background: rgba(255, 253, 248, 0.92);
  backdrop-filter: blur(4px);
}

.seg-btn {
  border: 0;
  background: none;
  color: var(--ink-3);
  font-size: 10px;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  cursor: pointer;
  transition: background 0.18s, color 0.18s;
}

.seg-btn + .seg-btn { border-left: 1px solid var(--line); }

.seg-btn.active {
  background: var(--ink);
  color: #f6f2e8;
}

.tool-icon {
  width: 24px;
  height: 24px;
  border: 1px solid var(--line);
  border-radius: 2px;
  background: rgba(255, 253, 248, 0.92);
  color: var(--ink-3);
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  transition: color 0.18s, border-color 0.18s;
}

.tool-icon:hover { color: var(--seal); border-color: var(--seal); }

/* ---------------- 聚类图例 ---------------- */
.cluster-panel {
  position: absolute;
  top: 52px;
  left: 16px;
  z-index: 4;
  width: 236px;
  max-height: calc(100% - 120px);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(255, 253, 248, 0.94);
  border: 1px solid var(--line);
  border-radius: 2px;
  backdrop-filter: blur(6px);
  box-shadow: 0 14px 34px -26px rgba(36, 31, 26, 0.6);
}

.cp-head {
  display: flex;
  justify-content: space-between;
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--ink);
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line-soft);
}

.cp-k { font-family: var(--sans); font-size: 10px; color: var(--muted); letter-spacing: 0.04em; }

.cp-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-right: 2px;
}

.cp-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10.5px;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
}

.cp-item i { width: 7px; height: 7px; flex-shrink: 0; border-radius: 1px; }
.cp-item span { overflow: hidden; text-overflow: ellipsis; }

.cp-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  padding-top: 6px;
  border-top: 1px solid var(--line-soft);
  font-size: 10px;
  color: var(--muted);
}

.cp-metrics b { font-family: var(--serif); color: var(--ink); font-size: 11px; margin-left: 3px; }

.cp-weights {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  font-size: 9.5px;
  color: var(--ink-3);
}

.cp-weights span {
  border: 1px solid var(--line-soft);
  border-radius: 2px;
  padding: 1px 5px;
}

.cp-foot {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--line-soft);
}

.cp-foot select {
  flex: 1;
  min-width: 0;
  height: 24px;
  border: 1px solid var(--line);
  border-radius: 2px;
  background: #fffefb;
  font-size: 10.5px;
  color: var(--ink-2);
  padding: 0 4px;
  outline: none;
}

.cp-evo {
  flex-shrink: 0;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--seal);
  border-radius: 2px;
  background: none;
  color: var(--seal);
  font-size: 10px;
  cursor: pointer;
  transition: background 0.18s, color 0.18s;
}

.cp-evo:hover { background: var(--seal); color: #fff; }

.legend-strip {
  position: absolute;
  left: 8px;
  right: 6px;
  bottom: 26px;
  z-index: 7;
  display: flex;
  gap: 9px;
  overflow: hidden;
  padding: 3px 6px;
  background: rgba(255, 253, 248, 0.86);
  border: 1px solid var(--line-soft);
  border-radius: 2px;
  backdrop-filter: blur(4px);
}

.legend-strip::-webkit-scrollbar { display: none; }

.ls-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 9px;
  white-space: nowrap;
  color: var(--ink-3);
  white-space: nowrap;
}

.ls-item i { width: 6px; height: 6px; border-radius: 1px; }

.ls-arrow {
  flex-shrink: 0;
  border: 0;
  background: none;
  padding: 0 2px;
  font-size: 15px;
  line-height: 1;
  color: var(--ink-3);
  cursor: pointer;
}

.ls-arrow:hover { color: var(--seal); }

/* ---------------- 审图号 ---------------- */
.map-attribution {
  position: absolute;
  left: 12px;
  bottom: 8px;
  z-index: 6;
  z-index: 6;
  font-size: 8.5px;
  letter-spacing: 0.04em;
  color: var(--muted);
  background: rgba(255, 253, 248, 0.7);
  padding: 1px 5px;
  border-radius: 1px;
  pointer-events: none;
}

/* ---------------- 悬浮信息 ---------------- */
.map-tip {
  position: fixed;
  z-index: 80;
  min-width: 168px;
  padding: 10px 12px;
  background: rgba(255, 253, 248, 0.98);
  border: 1px solid var(--line);
  border-radius: 2px;
  box-shadow: 0 16px 40px -26px rgba(36, 31, 26, 0.7);
  font-size: 11.5px;
  color: var(--ink-2);
}

.tip-head {
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink);
  letter-spacing: 0.06em;
  padding-bottom: 5px;
  margin-bottom: 5px;
  border-bottom: 1px solid var(--line-soft);
}

.tip-row {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  line-height: 1.7;
}

.tip-row span { color: var(--muted); }
.tip-row b { font-weight: 500; color: var(--ink); }

.tip-close {
  position: absolute;
  top: 6px;
  right: 6px;
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 10px;
  cursor: pointer;
}

:deep(.tip-box) { font-family: var(--sans); }
:deep(.tip-title) {
  font-family: var(--serif);
  font-size: 13px;
  letter-spacing: 0.06em;
  color: #241f1a;
  padding-bottom: 4px;
  margin-bottom: 4px;
  border-bottom: 1px solid #ece4d4;
}
:deep(.tip-line) { display: flex; justify-content: space-between; gap: 16px; line-height: 1.7; }
:deep(.tip-line span) { color: #9a8f80; }
:deep(.tip-line b) { font-weight: 500; color: #241f1a; }

/* ---------------- 演化弹窗 ---------------- */
.evo-mask {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4vh 3vw;
  background: rgba(28, 23, 19, 0.62);
  backdrop-filter: blur(3px);
}

.evo-modal {
  width: 100%;
  max-width: 1180px;
  height: 86vh;
  display: flex;
  flex-direction: column;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 2px;
  box-shadow: 0 30px 80px -40px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}

.evo-head {
  flex-shrink: 0;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  border-bottom: 2px solid #a9873f;
  background: linear-gradient(180deg, #2b3c34 0%, #1e2a24 100%);
}

.evo-title {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-family: var(--serif);
  font-size: 15px;
  letter-spacing: 0.12em;
  color: #f2e7ce;
}

.evo-title span {
  font-family: var(--sans);
  font-size: 10.5px;
  color: #bda67f;
  letter-spacing: 0.04em;
}

.evo-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 12px 18px 14px;
  overflow: auto;
}

.evo-meta { font-size: 10.5px; color: var(--muted); letter-spacing: 0.04em; }
.evo-loading { color: var(--seal); margin-left: 10px; }

.evo-head .icon-btn {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 2px;
  background: none;
  color: #c8b48c;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.18s, border-color 0.18s;
}

.evo-head .icon-btn:hover { color: #e9cc90; border-color: #a9873f; }

.evo-chart { flex: 1; min-height: 260px; width: 100%; }

.evo-insights {
  margin-top: 8px;
  padding: 9px 12px;
  background: #faf6ec;
  border-left: 2px solid var(--seal);
  font-size: 11.5px;
  line-height: 1.75;
  color: var(--ink-2);
}

.evo-insights p { margin: 0; }

.evo-chains {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 6px 12px;
  max-height: 150px;
  overflow-y: auto;
}

.evo-chain {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  background: #fffefb;
  border: 1px solid var(--line-soft);
  border-radius: 2px;
  min-width: 0;
}

.chain-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }

.chain-name {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chain-meta {
  font-size: 10px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}

.chain-trend {
  flex-shrink: 0;
  font-size: 10px;
  letter-spacing: 0.04em;
  padding: 1px 7px;
  border-radius: 1px;
  color: #fff;
}

.chain-trend.stable { background: #7c7062; }
.chain-trend.move { background: #4e6e5d; }
.chain-trend.rise { background: #8b3a24; }
.chain-trend.fall { background: #a2432b; }
.chain-trend.gap { background: #a98a52; }

.evo-note {
  margin: 8px 0 0;
  text-align: center;
  font-size: 10px;
  color: var(--muted);
  letter-spacing: 0.04em;
}


/* ---------------- 分省统计 ---------------- */
.tool-text {
  height: 24px;
  padding: 0 9px;
  border: 1px solid var(--line);
  border-radius: 2px;
  background: rgba(255, 253, 246, 0.92);
  color: var(--ink-3);
  font-size: 10px;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: background 0.18s, border-color 0.18s, color 0.18s;
}

.tool-text:hover { border-color: #a2432b; color: #a2432b; }
.tool-text.active { background: #a2432b; border-color: #a2432b; color: #fdf3e2; }

.province-panel {
  position: absolute;
  left: 16px;
  top: 52px;
  z-index: 4;
  width: 224px;
  max-height: calc(100% - 120px);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px 8px;
  background: rgba(255, 253, 246, 0.97);
  border: 1px solid var(--line);
  border-radius: 2px;
  box-shadow: 0 14px 34px -26px rgba(36, 31, 26, 0.6);
  backdrop-filter: blur(6px);
}

.pp-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line-soft);
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--ink);
}

.pp-head b { font-family: var(--sans); font-size: 11px; color: var(--seal); letter-spacing: 0; }

.pp-all {
  align-self: flex-start;
  border: 0;
  background: none;
  padding: 1px 2px;
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--ink-3);
  cursor: pointer;
}

.pp-all:hover, .pp-all.active { color: var(--seal); }

.pp-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding-right: 2px;
}

.pp-item {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 30px;
  align-items: center;
  gap: 6px;
  border: 0;
  background: none;
  padding: 3px 2px;
  text-align: left;
  cursor: pointer;
  color: var(--ink-2);
  font-size: 10.5px;
  transition: background 0.15s, color 0.15s;
}

.pp-item:hover { background: var(--seal-soft); }
.pp-item.active { color: var(--seal); background: rgba(162, 67, 43, 0.08); }

.pp-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.pp-bar { height: 2px; background: rgba(141, 122, 95, 0.14); overflow: hidden; }

.pp-bar i { display: block; height: 100%; background: linear-gradient(90deg, rgba(162, 67, 43, 0.35), #a2432b); }

.pp-count { text-align: right; font-family: var(--serif); font-size: 11px; color: var(--ink); font-variant-numeric: tabular-nums; }

.pp-item.active .pp-count { color: var(--seal); }

.pp-note {
  margin: 0;
  padding-top: 5px;
  border-top: 1px solid var(--line-soft);
  font-size: 9px;
  letter-spacing: 0.02em;
  color: var(--muted);
}
@media (max-width: 1180px) {
  .cluster-panel { width: 210px; }
}

@media (max-width: 1280px) {
  .era-strip { gap: 0; row-gap: 1px; }
  .era-chip { padding: 3px 3px; font-size: 9px; letter-spacing: 0.02em; }
}

@media (max-width: 1200px) {
  .era-chip { padding: 2px 3px; }
}
</style>
