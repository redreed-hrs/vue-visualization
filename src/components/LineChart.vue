<template>
  <div class="chart" ref="chartRef"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  chartData: { type: Object, default: () => ({ xAxisData: [], seriesData: [] }) },
  expanded: { type: Boolean, default: false }
})

const emit = defineEmits(['yearClick'])

const chartRef = ref(null)
let chartInstance = null

const formatNumber = (value) => Number(value).toLocaleString()

const compactNumber = (value) => {
  const num = Number(value)
  if (!Number.isFinite(num)) return ''
  if (Math.abs(num) >= 10000) {
    const wan = num / 10000
    return `${Number.isInteger(wan) ? wan : wan.toFixed(1)}万`
  }
  return formatNumber(num)
}

const buildOption = () => {
  const years = props.chartData.xAxisData || []
  const source = props.chartData.seriesData || []
  const values = source.filter((value) => typeof value === 'number')
  const minValue = values.length ? Math.min(...values) : 0
  const maxValue = values.length ? Math.max(...values) : 1
  const niceStep = (raw) => {
    const exp = Math.floor(Math.log10(raw))
    const base = Math.pow(10, exp)
    const n = raw / base
    const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
    return step * base
  }
  const step = niceStep(Math.max((maxValue - minValue) / 5, 1000))
  const yMin = Math.max(0, Math.floor((minValue - step * 0.35) / step) * step)
  const yMax = Math.ceil((maxValue + step * 0.35) / step) * step
  const ySplit = Math.min(6, Math.max(3, Math.round((yMax - yMin) / step)))
  const fontSize = props.expanded ? 12 : 10

  const points = source.map((value, index) => ({
    value,
    label: {
      show: true,
      position: index === 0 ? 'bottom' : 'top',
      distance: index === 0 ? 12 : 8,
      offset: index === 0 ? [10, 0] : 0,
      backgroundColor: index === 0 ? 'rgba(251, 246, 233, 0.96)' : 'transparent',
      padding: index === 0 ? [3, 5] : 0,
      borderRadius: 2,
      color: '#4d3d2b',
      fontWeight: index === 0 ? 600 : 400,
      z: 20
    }
  }))

  return {
    animationDuration: 520,
    backgroundColor: 'transparent',
    grid: {
      left: props.expanded ? 18 : 10,
      right: props.expanded ? 24 : 16,
      top: props.expanded ? 40 : 30,
      bottom: props.expanded ? 12 : 4,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      axisPointer: { type: 'line', lineStyle: { color: 'rgba(176,137,74,0.55)', type: 'dashed' } },
      backgroundColor: 'rgba(255, 253, 245, 0.98)',
      borderColor: '#cdb68c',
      borderWidth: 1,
      padding: [8, 10],
      textStyle: { color: '#241f1a', fontSize: 11.5 },
      extraCssText: 'box-shadow: 0 12px 30px -18px rgba(36,31,26,.55); border-radius: 2px;',
      formatter: (params) => {
        const item = params[0]
        if (!item) return ''
        return `<div style="font-family:Songti SC,SimSun,serif;font-size:12px;">${item.name} 年</div>
          <div style="color:#9a8f80;font-size:10px;">财政投入</div>
          <div style="font-family:Songti SC,SimSun,serif;font-size:15px;color:#241f1a;">${formatNumber(item.value)} <span style="font-size:10px;color:#9a8f80;">万元</span></div>`
      }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: years,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#c8b28c' } },
      axisLabel: { color: '#5f4c35', fontSize: fontSize + 1, fontWeight: 500, interval: 0, margin: 12 }
    },
    yAxis: {
      type: 'value',
      min: yMin,
      max: yMax,
      splitNumber: ySplit,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#5a4632', fontSize: fontSize + 1, fontWeight: 500, formatter: compactNumber },
      splitLine: { lineStyle: { color: 'rgba(122, 101, 74, 0.45)', width: 1, type: 'solid' } }
    },
    series: [{
      name: '财政投入',
      type: 'line',
      data: points,
      smooth: 0.24,
      symbol: 'circle',
      symbolSize: props.expanded ? 7 : 4.5,
      showSymbol: true,
      itemStyle: { color: '#8a5a2b', borderColor: '#fffdf5', borderWidth: 1.2 },
      lineStyle: { width: props.expanded ? 2 : 1.7, color: '#8a5a2b' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(176, 137, 74, 0.16)' },
          { offset: 1, color: 'rgba(176, 137, 74, 0.01)' }
        ])
      },
      label: {
        show: true,
        position: 'top',
        distance: 6,
        color: '#4d3d2b',
        fontFamily: 'Songti SC, SimSun, serif',
        fontSize: Math.max(9.5, fontSize),
        formatter: (params) => compactNumber(params.value).replace('万', '')
      },
      labelLayout: { hideOverlap: false },
      emphasis: { focus: 'series' }
    }]
  }
}

const initChart = () => {
  if (!chartRef.value) return
  if (chartInstance) chartInstance.dispose()
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(buildOption())

  chartInstance.getZr().off('click')
  chartInstance.getZr().on('click', (params) => {
    const point = chartInstance.convertFromPixel({ seriesIndex: 0 }, [params.offsetX, params.offsetY])
    if (!point || point[0] === undefined) return
    const index = Math.round(point[0])
    const years = props.chartData.xAxisData || []
    if (index >= 0 && index < years.length) emit('yearClick', years[index])
  })
}

let resizeObserver = null
const resizeHandler = () => chartInstance && chartInstance.resize()

onMounted(() => {
  initChart()
  if (window.ResizeObserver && chartRef.value) {
    resizeObserver = new ResizeObserver(resizeHandler)
    resizeObserver.observe(chartRef.value)
  } else {
    window.addEventListener('resize', resizeHandler)
  }
})

onUnmounted(() => {
  if (resizeObserver) resizeObserver.disconnect()
  window.removeEventListener('resize', resizeHandler)
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})

watch(() => props.chartData, () => chartInstance && chartInstance.setOption(buildOption(), true), { deep: true })
watch(() => props.expanded, () => chartInstance && chartInstance.setOption(buildOption(), true))
</script>

<style scoped>
.chart {
  width: 100%;
  height: 100%;
  min-height: 0;
}
</style>
