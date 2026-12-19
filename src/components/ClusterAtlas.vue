<template>
  <Teleport to="body">
    <div v-if="visible" class="atlas-mask" @click.self="close">
      <div class="atlas-modal">
        <header class="atlas-head">
          <div class="atlas-title">
            加权 K-Means++---算法图谱
            <span>特征加权---空间约束---簇画像---演化</span>
          </div>
          <div class="atlas-head-tools">
            <span class="atlas-hint">12 维时空特征</span>
            <button class="atlas-close" type="button" @click="close">✕</button>
          </div>
        </header>

        <div class="atlas-body">
          <div v-if="!report" class="atlas-loading">
            <span class="atlas-loading-dot"></span>
            正在读取加权 K-Means++ 聚类结果…
          </div>

          <template v-else>
            <div class="atlas-topline">
              <div class="atlas-steps">
                <article v-for="(step, index) in steps" :key="step.title" class="atlas-step">
                  <span class="atlas-step-no">{{ String(index + 1).padStart(2, '0') }}</span>
                  <div class="atlas-step-text">
                    <b>{{ step.title }}</b>
                    <p>{{ step.text }}</p>
                  </div>
                  <i v-if="index < steps.length - 1" class="atlas-step-link" aria-hidden="true"></i>
                </article>
              </div>

              <div class="atlas-metrics">
                <div v-for="metric in metrics" :key="metric.label" class="atlas-metric">
                  <i>{{ metric.label }}</i>
                  <b>{{ metric.value }}</b>
                  <small>{{ metric.note }}</small>
                </div>
              </div>
            </div>

            <div class="atlas-charts">
              <section class="atlas-card">
                <header class="atlas-card-head">
                  <h3>特征权重---极坐标</h3>
                  <span>权重 %</span>
                </header>
                <div ref="weightEl" class="atlas-chart atlas-chart-polar"></div>
                <p class="atlas-note">12 维特征按权重缩放后进入加权距离；当前权重居前的维度：{{ topWeightLabels }}。</p>
              </section>

              <section class="atlas-card">
                <header class="atlas-card-head">
                  <h3>簇规模---玫瑰图</h3>
                  <span>{{ clusterList.length }} 簇</span>
                </header>
                <div ref="roseEl" class="atlas-chart atlas-chart-rose"></div>
                <div class="atlas-rose-legend">
                  <span v-for="cluster in clustersBySize" :key="cluster.clusterId">
                    <i :style="{ backgroundColor: cluster.color }"></i>
                    <em :title="cluster.clusterName">{{ cluster.clusterName }}</em>
                    <b>{{ cluster.size }}</b>
                  </span>
                </div>
              </section>

              <section class="atlas-card">
                <header class="atlas-card-head">
                  <h3>覆盖半径 × 规模---气泡</h3>
                  <span>气泡大小 = 世界遗产数</span>
                </header>
                <div ref="bubbleEl" class="atlas-chart atlas-chart-bubble"></div>
                <p class="atlas-note">横轴为簇覆盖半径（质心到簇内最远成员的距离）、纵轴为簇规模；仅标注规模前 6 簇，其余可悬停查看；右侧“时空演化”可继续查看跨朝代聚类链。</p>
              </section>
            </div>

            <section class="atlas-evolution">
              <header class="atlas-card-head">
                <div class="atlas-evo-title">
                  <h3>跨朝代演化---聚集区热力</h3>
                  <span v-if="evolution">
                    k = {{ evolution.k }}---{{ evolution.clusters?.length }} 条演化链---按规模取前 8
                  </span>
                </div>
                <span class="atlas-evo-legend">浅 → 深：成员数量</span>
              </header>
              <div v-if="evolutionLoading" class="atlas-evo-loading">
                <span class="atlas-loading-dot"></span>正在读取跨朝代演化链…
              </div>
              <div v-else-if="evolutionError" class="atlas-evo-loading">{{ evolutionError }}</div>
              <div v-else-if="evolution" class="atlas-evo-body">
                <div ref="evolutionEl" class="atlas-chart atlas-chart-evolution"></div>
                <aside class="atlas-insights">
                  <h4>演化洞见</h4>
                  <ul>
                    <li v-for="(insight, index) in evolution.insights || []" :key="index">
                      <span>{{ String(index + 1).padStart(2, '0') }}</span>{{ insight }}
                    </li>
                  </ul>
                </aside>
              </div>
            </section>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { fetchEvolution } from '../api'

const props = defineProps({
  visible: { type: Boolean, default: false },
  report: { type: Object, default: null }
})
const emit = defineEmits(['update:visible'])

const PALETTE = ['#8c6239', '#4e6e5d', '#9c4a32', '#5a6b7b', '#b0894e', '#6e5a73', '#7a7b4f', '#a65e4a', '#3f5e63', '#8e6e8a']

const report = computed(() => props.report)
const features = computed(() => report.value?.featureWeights || [])
const topWeightLabels = computed(() =>
  [...features.value]
    .sort((a, b) => (b.weight || 0) - (a.weight || 0))
    .slice(0, 3)
    .map((feature) => feature.name)
    .join('、')
)
const clusterList = computed(() => (report.value?.clusters || []).map((cluster, index) => ({
  ...cluster,
  color: PALETTE[index % PALETTE.length]
})))
const clustersBySize = computed(() => [...clusterList.value].sort((a, b) => b.size - a.size))
const bubbleLabelNames = computed(() => new Set(clustersBySize.value.slice(0, 6).map((cluster) => cluster.clusterName)))
const ATLAS_SHORT_NAMES = {
  '华北-官式建筑': '官式',
  '华北-官式建筑-2': '官式2',
  '华东-江南水乡': '江南',
  '西北-西北古建': '西北',
  '华中-中原官式': '中原',
  '华东-史前遗址': '史前',
  '华东-史前遗址-2': '史前2',
  '西南-西南民族建筑': '民族',
  '西南-西南民族建筑-2': '民族2',
  '东北-古遗址': '东北',
  '华东-江南水乡-2': '江南2',
  '华东-近现代史迹': '近代',
  '华中-古遗址': '古遗址',
  '华中-古遗址-2': '古遗址2',
  '西南-石窟石刻': '石窟',
  '华南-岭南建筑': '岭南',
  '华中-中原官式-2': '中原2',
  '华东-石窟石刻': '石窟2',
  '华北-史前遗址': '史前2',
  '华北-史前遗址-2': '史前3',
  '西北-西北古遗址': '遗址',
  '西北-西北古遗址-2': '遗址2',
  '青藏-高原藏建': '藏建',
  '华北-石窟石刻': '石窟3',
  '华北-近现代史迹': '近现代'
}
const shortClusterLabel = (name) =>
  ATLAS_SHORT_NAMES[name] || (name.split('-').slice(1).join('-') || name).slice(0, 3)

const metrics = computed(() => {
  const m = report.value?.metrics
  if (!m) return []
  return [
    { label: '轮廓系数', value: Number(m.silhouette || 0).toFixed(3), note: '越接近 1 越紧凑' },
    { label: 'DBI', value: Number(m.daviesBouldin || 0).toFixed(3), note: '簇间分离度' },
    { label: '惯性', value: Number(m.inertia || 0).toFixed(0), note: '簇内平方和' },
    { label: '迭代', value: m.iterations ?? '—', note: '收敛步数' }
  ]
})

const steps = computed(() => {
  const top = features.value[0]
  const m = report.value?.metrics
  return [
    {
      title: '特征加权',
      text: `12 维时空特征按权重缩放${top ? `，${top.name} ${Math.round(top.weight * 100)}% 居首` : ''}。`
    },
    {
      title: 'K-Means++ 初始化',
      text: '以 D² 概率选取初始质心，让初始中心尽量分散，降低随机性。'
    },
    {
      title: '加权距离分配',
      text: '空间位置、时代、类型、密度与财政投入共同参与距离计算。'
    },
    {
      title: '迭代收敛',
      text: `轮廓系数 ${Number(m?.silhouette || 0).toFixed(3)}、DBI ${Number(m?.daviesBouldin || 0).toFixed(3)}，迭代 ${m?.iterations ?? '—'} 次。`
    }
  ]
})

const evolution = ref(null)
const evolutionLoading = ref(false)
const evolutionError = ref('')
const evolutionRows = computed(() => {
  const clusters = evolution.value?.clusters || []
  return [...clusters]
    .sort((a, b) => (b.totalSites || 0) - (a.totalSites || 0))
    .slice(0, 8)
})
const evolutionDynasties = computed(() => {
  const order = evolution.value?.dynasties || []
  const present = new Set()
  evolutionRows.value.forEach((cluster) => {
    ;(cluster.dynastySnapshots || []).forEach((snapshot) => present.add(snapshot.dynasty))
  })
  return order.filter((dynasty) => present.has(dynasty))
})

const weightEl = ref(null)
const roseEl = ref(null)
const bubbleEl = ref(null)
const evolutionEl = ref(null)
let weightChart = null
let roseChart = null
let bubbleChart = null
let evolutionChart = null
let resizeObserver = null

const tooltipStyle = {
  backgroundColor: 'rgba(255, 253, 248, 0.97)',
  borderColor: '#ded3bf',
  borderWidth: 1,
  textStyle: { color: '#4d3d2b', fontSize: 11 },
  extraCssText: 'box-shadow: 0 12px 28px -20px rgba(40,28,12,.6);'
}

const disposeChart = (chart) => {
  if (chart && !chart.isDisposed()) chart.dispose()
}

const disposeCharts = () => {
  disposeChart(weightChart)
  disposeChart(roseChart)
  disposeChart(bubbleChart)
  disposeChart(evolutionChart)
  weightChart = null
  roseChart = null
  bubbleChart = null
  evolutionChart = null
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
}

const renderWeightChart = () => {
  if (!weightEl.value || !features.value.length) return
  weightChart = echarts.init(weightEl.value)
  const values = features.value.map((feature) => +(feature.weight * 100).toFixed(1))
  const maxValue = Math.ceil(Math.max(...values, 8) * 1.18)
  const barColors = ['#b0894e', '#4e6e5d', '#a2432b', '#5a6b7b']
  weightChart.setOption({
    animationDuration: 700,
    tooltip: {
      ...tooltipStyle,
      trigger: 'item',
      formatter: (params) => `<b>${params.name}</b><br/>权重 ${params.value}%`
    },
    title: {
      text: '12 维',
      subtext: '特征权重',
      left: 'center',
      top: '41%',
      textStyle: { fontFamily: 'Songti SC, SimSun, serif', fontSize: 22, fontWeight: 600, color: '#3b2a18' },
      subtextStyle: { color: '#8d7a5f', fontSize: 9.5 }
    },
    polar: { center: ['50%', '53%'], radius: ['22%', '73%'] },
    angleAxis: {
      type: 'category',
      data: features.value.map((feature) => feature.name),
      startAngle: 90,
      boundaryGap: true,
      axisLine: { lineStyle: { color: '#d8c7a8' } },
      axisTick: { show: false },
      axisLabel: { color: '#6b5b45', fontSize: 9.5, margin: 11, interval: 0 },
      splitLine: { show: false }
    },
    radiusAxis: {
      type: 'value',
      min: 0,
      max: maxValue,
      axisLine: { show: false },
      axisTick: { show: false },
      splitNumber: 4,
      axisLabel: { show: false },
      splitLine: { lineStyle: { color: 'rgba(170, 145, 104, 0.22)' } }
    },
    series: [{
      type: 'bar',
      coordinateSystem: 'polar',
      barWidth: '52%',
      roundCap: true,
      data: values.map((value, index) => ({
        value,
        name: features.value[index].name,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: barColors[index % barColors.length] },
            { offset: 1, color: '#8a5a2b' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      })),
      emphasis: { itemStyle: { shadowBlur: 12, shadowColor: 'rgba(162, 67, 43, 0.35)' } }
    }]
  })
}

const renderRoseChart = () => {
  if (!roseEl.value || !clusterList.value.length) return
  roseChart = echarts.init(roseEl.value)
  const total = clusterList.value.reduce((sum, cluster) => sum + cluster.size, 0)
  roseChart.setOption({
    animationDuration: 800,
    tooltip: {
      ...tooltipStyle,
      trigger: 'item',
      formatter: (params) => `<b>${params.name}</b><br/>${params.value} 处---占比 ${((params.value / total) * 100).toFixed(1)}%`
    },
    title: {
      text: String(total),
      subtext: `处国保 / ${clusterList.value.length} 簇`,
      left: 'center',
      top: '39%',
      textStyle: { fontFamily: 'Songti SC, SimSun, serif', fontSize: 29, fontWeight: 600, color: '#3b2a18' },
      subtextStyle: { color: '#8d7a5f', fontSize: 9.5 }
    },
    series: [{
      type: 'pie',
      radius: ['28%', '82%'],
      center: ['50%', '52%'],
      roseType: 'radius',
      minAngle: 2,
      itemStyle: { borderColor: '#fbf6e9', borderWidth: 1.2 },
      label: { show: false },
      labelLine: { show: false },
      emphasis: {
        scale: true,
        scaleSize: 5,
        label: { show: true, color: '#3b2a18', fontSize: 10, formatter: (params) => params.name }
      },
      data: clustersBySize.value.map((cluster) => ({
        name: cluster.clusterName,
        value: cluster.size,
        itemStyle: { color: cluster.color }
      }))
    }]
  })
}

const renderBubbleChart = () => {
  if (!bubbleEl.value || !clusterList.value.length) return
  bubbleChart = echarts.init(bubbleEl.value)
  bubbleChart.setOption({
    animationDuration: 700,
    tooltip: {
      ...tooltipStyle,
      trigger: 'item',
      formatter: (params) => {
        const [radius, size, heritage, share] = params.value
        return `<b>${params.name}</b><br/>覆盖半径 ${Number(radius).toFixed(0)} km<br/>簇规模 ${size} 处<br/>世界遗产 ${heritage} 处<br/>占比 ${Number(share).toFixed(2)}%`
      }
    },
    grid: { left: 50, right: 18, top: 30, bottom: 38 },
    xAxis: {
      type: 'value',
      name: '覆盖半径 km',
      nameTextStyle: { color: '#9a876b', fontSize: 9 },
      axisLabel: { color: '#9a876b', fontSize: 9 },
      axisLine: { lineStyle: { color: '#d8c7a8' } },
      splitLine: { lineStyle: { color: 'rgba(170, 145, 104, 0.18)', type: 'dashed' } }
    },
    yAxis: {
      type: 'value',
      name: '规模 处',
      nameTextStyle: { color: '#9a876b', fontSize: 9 },
      axisLabel: { color: '#9a876b', fontSize: 9 },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: 'rgba(170, 145, 104, 0.18)', type: 'dashed' } }
    },
    series: [{
      type: 'scatter',
      symbolSize: (value) => 12 + Math.min(30, (value[2] || 0) * 0.8 + (value[1] / 700) * 16),
      label: {
        show: true,
        formatter: (params) => {
          if (!bubbleLabelNames.value.has(params.name)) return ''
          return shortClusterLabel(params.name)
        },
        position: 'top',
        color: '#5b4934',
        fontSize: 8.5
      },
      labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
      emphasis: { focus: 'series', label: { show: true } },
      data: clusterList.value.map((cluster) => ({
        name: cluster.clusterName,
        value: [cluster.radiusKm, cluster.size, cluster.worldHeritageCount || 0, cluster.share],
        itemStyle: { color: cluster.color, opacity: 0.88, borderColor: '#fffdf5', borderWidth: 1 }
      }))
    }]
  })
}

const renderEvolution = () => {
  const rows = evolutionRows.value
  const dynasties = evolutionDynasties.value
  if (!evolutionEl.value || !rows.length || !dynasties.length) return
  disposeChart(evolutionChart)
  evolutionChart = echarts.init(evolutionEl.value)
  const counts = new Map()
  rows.forEach((cluster, y) => {
    ;(cluster.dynastySnapshots || []).forEach((snapshot) => {
      counts.set(`${y}|${snapshot.dynasty}`, snapshot.memberCount || 0)
    })
  })
  const data = []
  rows.forEach((cluster, y) => {
    dynasties.forEach((dynasty, x) => {
      const count = counts.get(`${y}|${dynasty}`) || 0
      if (count > 0) data.push([x, y, count])
    })
  })
  const maxCount = Math.max(1, ...data.map((item) => item[2]))
  evolutionChart.setOption({
    animationDuration: 700,
    tooltip: {
      ...tooltipStyle,
      trigger: 'item',
      formatter: (params) => {
        const [x, y, count] = params.value
        const cluster = rows[y]
        return `<b>${cluster.clusterName}</b><br/>${dynasties[x]}---${count} 处<br/>${cluster.trend || ''}---${cluster.span || ''}`
      }
    },
    grid: { left: 108, right: 16, top: 8, bottom: 54 },
    xAxis: {
      type: 'category',
      data: dynasties,
      axisLine: { lineStyle: { color: '#d8c7a8' } },
      axisTick: { show: false },
      axisLabel: { color: '#6b5b45', fontSize: 9, interval: 0, rotate: 38 }
    },
    yAxis: {
      type: 'category',
      data: rows.map((cluster) => (cluster.clusterName || '').replace(/聚集区$/, '').slice(0, 8)),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#5d4c36', fontSize: 9.5 }
    },
    visualMap: {
      show: false,
      min: 0,
      max: maxCount,
      inRange: { color: ['#f4ecd9', '#e7d8bc', '#d4b07a', '#be8554', '#a35b39', '#7f2f22'] }
    },
    series: [{
      type: 'heatmap',
      data,
      itemStyle: { borderColor: '#fbf6e9', borderWidth: 2, borderRadius: 1 },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(162, 67, 43, 0.35)' } }
    }]
  })
  if (resizeObserver) resizeObserver.observe(evolutionEl.value)
}

const renderCharts = () => {
  disposeCharts()
  if (!props.visible) return
  if (window.ResizeObserver) {
    resizeObserver = new ResizeObserver(() => {
      weightChart?.resize()
      roseChart?.resize()
      bubbleChart?.resize()
      evolutionChart?.resize()
    })
  }
  renderWeightChart()
  renderRoseChart()
  renderBubbleChart()
  if (evolution.value) renderEvolution()
  if (resizeObserver) {
    ;[weightEl.value, roseEl.value, bubbleEl.value, evolutionEl.value].forEach((element) => element && resizeObserver.observe(element))
  }
}

const scheduleRender = () => {
  if (!props.visible || !report.value) return
  nextTick(() => requestAnimationFrame(renderCharts))
}

const scheduleEvolutionRender = () => {
  if (!props.visible || !evolution.value) return
  nextTick(() => requestAnimationFrame(renderEvolution))
}

const loadEvolution = async () => {
  if (evolution.value || evolutionLoading.value) return
  evolutionLoading.value = true
  evolutionError.value = ''
  try {
    evolution.value = await fetchEvolution(4)
  } catch (error) {
    console.error('演化链加载失败', error)
    evolutionError.value = '跨朝代演化数据暂时不可用'
  } finally {
    evolutionLoading.value = false
  }
  scheduleEvolutionRender()
}

const close = () => emit('update:visible', false)

watch(() => props.visible, (visible) => {
  if (visible) {
    scheduleRender()
    loadEvolution()
  } else disposeCharts()
})

watch(() => props.report, () => {
  if (props.visible) scheduleRender()
}, { deep: false })

onBeforeUnmount(disposeCharts)
</script>

<style scoped>
.atlas-mask {
  position: fixed;
  inset: 0;
  z-index: 97;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3vh 3vw;
  background: rgba(16, 22, 19, 0.8);
  backdrop-filter: blur(5px);
}

.atlas-modal {
  width: min(1440px, 96vw);
  height: 92vh;
  display: flex;
  flex-direction: column;
  background: #fbf6e9;
  border: 1px solid #cdb68c;
  border-radius: 2px;
  box-shadow: 0 34px 90px -40px rgba(0, 0, 0, 0.8);
  overflow: hidden;
}

.atlas-head {
  flex-shrink: 0;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: linear-gradient(180deg, #2b3c34, #1e2a24);
  border-bottom: 2px solid #a9873f;
}

.atlas-title {
  display: flex;
  align-items: baseline;
  gap: 14px;
  font-family: var(--serif);
  font-size: 19px;
  letter-spacing: 0.2em;
  color: #f2e7ce;
}

.atlas-title span {
  font-family: var(--sans);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: #bda67f;
}

.atlas-head-tools { display: flex; align-items: center; gap: 16px; }

.atlas-hint {
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: #bda67f;
}

.atlas-close {
  width: 28px;
  height: 28px;
  border: 1px solid transparent;
  border-radius: 2px;
  background: none;
  color: #c8b48c;
  font-size: 15px;
  cursor: pointer;
}

.atlas-close:hover { color: #e9cc90; border-color: #a9873f; }

.atlas-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 18px 18px;
  background:
    radial-gradient(circle at 15% 0%, rgba(255, 252, 243, 0.95), transparent 50%),
    #f7f1e2;
}

.atlas-loading {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: #8d7a5f;
}

.atlas-loading-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #a2432b;
  animation: atlas-pulse 1.2s infinite;
}

@keyframes atlas-pulse {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1); }
}

.atlas-topline {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}

.atlas-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.atlas-step {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 10px;
  border: 1px solid #e1d1b2;
  background: #fffefb;
  min-width: 0;
}

.atlas-step-no {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  border: 1px solid #b0894e;
  border-radius: 50%;
  background: #fbf6e9;
  font-family: var(--serif);
  font-size: 10px;
  color: #a2432b;
  font-variant-numeric: tabular-nums;
}

.atlas-step-text { min-width: 0; }

.atlas-step-text b {
  display: block;
  margin-bottom: 4px;
  font-family: var(--serif);
  font-size: 12px;
  color: #3b2a18;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.atlas-step-text p {
  margin: 0;
  font-size: 9.5px;
  line-height: 1.65;
  color: #7d6b53;
}

.atlas-step-link {
  position: absolute;
  top: 50%;
  right: -7px;
  width: 11px;
  height: 1px;
  background: #cbb58f;
  z-index: 1;
}

.atlas-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.atlas-metric {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 8px 10px;
  border: 1px solid #e1d1b2;
  border-left: 2px solid #a2432b;
  background: #fffefb;
}

.atlas-metric i {
  font-style: normal;
  font-size: 9px;
  letter-spacing: 0.08em;
  color: #8d7a5f;
}

.atlas-metric b {
  font-family: var(--serif);
  font-size: 20px;
  line-height: 1.15;
  color: #3b2a18;
  font-variant-numeric: tabular-nums;
}

.atlas-metric small {
  font-size: 8.5px;
  color: #a08d70;
}

.atlas-charts {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr) minmax(0, 1.2fr);
  gap: 14px;
}

.atlas-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 11px 12px 12px;
  border: 1px solid #e1d1b2;
  background: #fffefb;
  box-shadow: 0 14px 30px -28px rgba(60, 40, 15, 0.5);
}

.atlas-card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 7px;
  border-bottom: 1px solid #eee2cc;
}

.atlas-card-head h3 {
  margin: 0;
  font-family: var(--serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #3b2a18;
}

.atlas-card-head span {
  flex-shrink: 0;
  font-size: 9px;
  letter-spacing: 0.04em;
  color: #a08d70;
}

.atlas-chart { width: 100%; }

.atlas-chart-polar { height: 340px; }
.atlas-chart-rose { height: 230px; }
.atlas-chart-bubble { height: 350px; }

.atlas-note {
  margin: 5px 0 0;
  font-size: 9px;
  line-height: 1.65;
  color: #8d7a5f;
}

.atlas-rose-legend {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px 8px;
  max-height: 170px;
  margin-top: 3px;
  padding-right: 2px;
  overflow-y: auto;
}

.atlas-rose-legend span {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  font-size: 9px;
  color: #5d4c36;
}

.atlas-rose-legend i {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.atlas-rose-legend em {
  flex: 1;
  min-width: 0;
  font-style: normal;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.atlas-rose-legend b {
  flex-shrink: 0;
  font-family: var(--serif);
  font-size: 10px;
  color: #3b2a18;
  font-variant-numeric: tabular-nums;
}

.atlas-evolution {
  margin-top: 14px;
  padding: 11px 12px 12px;
  border: 1px solid #e1d1b2;
  background: #fffefb;
  box-shadow: 0 14px 30px -28px rgba(60, 40, 15, 0.5);
}

.atlas-evo-title {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
}

.atlas-evo-legend {
  color: #a08d70;
  font-size: 9px;
  white-space: nowrap;
}

.atlas-evo-body {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: 14px;
  margin-top: 6px;
}

.atlas-chart-evolution { height: 252px; }

.atlas-insights {
  min-width: 0;
  padding-left: 14px;
  border-left: 1px solid #eee2cc;
}

.atlas-insights h4 {
  margin: 2px 0 8px;
  font-family: var(--serif);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: #3b2a18;
}

.atlas-insights ul {
  list-style: none;
  margin: 0;
  padding: 0 4px 0 0;
  max-height: 216px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.atlas-insights li {
  display: flex;
  align-items: baseline;
  gap: 7px;
  font-size: 9.5px;
  line-height: 1.65;
  color: #6b5941;
}

.atlas-insights li span {
  flex-shrink: 0;
  font-family: var(--serif);
  font-size: 9px;
  color: #a2432b;
}

.atlas-evo-loading {
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 11px;
  color: #8d7a5f;
}

@media (max-width: 1180px) {
  .atlas-charts { grid-template-columns: 1fr 1fr; }
  .atlas-card:last-child { grid-column: 1 / -1; }
  .atlas-evo-body { grid-template-columns: 1fr; }
  .atlas-insights { border-left: 0; padding-left: 0; border-top: 1px solid #eee2cc; padding-top: 10px; }
}

@media (max-width: 820px) {
  .atlas-steps { grid-template-columns: 1fr 1fr; }
  .atlas-metrics { grid-template-columns: 1fr 1fr; }
  .atlas-charts { grid-template-columns: 1fr; }
  .atlas-title span { display: none; }
}
</style>
