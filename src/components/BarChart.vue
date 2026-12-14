<template>
  <div class="chart" ref="chartRef"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  chartData: { type: Object, default: () => ({ xAxisData: [], seriesData: [] }) },
  yAxisMin: { type: Number, default: null },
  yAxisMax: { type: Number, default: null },
  yAxisInterval: { type: Number, default: null },
  expanded: { type: Boolean, default: false }
})

const emit = defineEmits(['bar-click'])

const chartRef = ref(null)
let chartInstance = null

const shortLabel = (name) => {
  if (!name) return ''
  return name
    .replace('旧石器时代', '旧石器')
    .replace('新石器时代', '新石器')
    .replace('西周春秋', '西周')
    .replace('近现代重要史迹及代表性建筑', '近现代')
    .slice(0, 5)
}

const buildOption = () => {
  const data = props.chartData.seriesData || []
  const categories = props.chartData.xAxisData || []
  const values = data.filter((value) => value !== null && value !== undefined)
  const yMax = Math.ceil(props.yAxisMax ?? Math.max(...values, 1))
  const rotate = categories.length > 10 ? 36 : 0
  const fontSize = props.expanded ? 12 : 10

  return {
    animationDuration: 420,
    backgroundColor: 'transparent',
    grid: {
      left: props.expanded ? 48 : 2,
      right: props.expanded ? 20 : 6,
      top: props.expanded ? 34 : 24,
      bottom: props.expanded ? (rotate ? 44 : 10) : (rotate ? 36 : 6),
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(154, 143, 128, 0.08)' } },
      backgroundColor: 'rgba(255, 253, 245, 0.98)',
      borderColor: '#cdb68c',
      borderWidth: 1,
      padding: [8, 10],
      textStyle: { color: '#241f1a', fontSize: 11.5 },
      extraCssText: 'box-shadow: 0 12px 30px -18px rgba(36,31,26,.55); border-radius: 2px;',
      formatter: (params) => {
        const item = params[0]
        if (!item || item.value === null || item.value === undefined) return ''
        return `<div style="font-family:Songti SC,SimSun,serif;font-size:12px;">${item.name}</div>
          <div style="color:#9a8f80;font-size:10px;">保护单位</div>
          <div style="font-family:Songti SC,SimSun,serif;font-size:15px;color:#241f1a;">${item.value} <span style="font-size:10px;color:#9a8f80;">处</span></div>`
      }
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#d8c4a0' } },
      axisLabel: {
        interval: 0,
        rotate,
        align: rotate ? 'right' : 'center',
        margin: rotate ? 8 : 8,
        color: '#5f4c35',
        fontSize,
        formatter: shortLabel
      }
    },
    yAxis: {
      type: 'value',
      min: props.yAxisMin ?? 0,
      max: yMax,
      interval: props.yAxisInterval || undefined,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8d7a5f', fontSize, formatter: (value) => (Number.isInteger(value) ? value : '') },
      splitLine: { lineStyle: { color: 'rgba(205, 182, 140, 0.4)', type: 'dashed' } }
    },
    series: [{
      name: '保护单位',
      type: 'bar',
      data,
      barMaxWidth: props.expanded ? 34 : 22,
      barCategoryGap: '42%',
      itemStyle: {
        borderRadius: [1, 1, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#c08a45' },
          { offset: 1, color: '#8a5a2b' }
        ])
      },
      emphasis: { itemStyle: { color: '#a2432b' } },
      label: {
        show: true,
        position: 'top',
        distance: 3,
        color: '#4d3d2b',
        fontFamily: 'Songti SC, SimSun, serif',
        fontSize,
        formatter: (params) => (params.value === null || params.value === undefined ? '' : params.value)
      },
      labelLayout: { hideOverlap: true }
    }]
  }
}

const initChart = () => {
  if (!chartRef.value) return
  if (chartInstance) chartInstance.dispose()
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(buildOption())

  chartInstance.off('click')
  chartInstance.on('click', (params) => {
    if (params.componentType === 'series' && params.value !== null && params.value !== undefined) {
      emit('bar-click', { name: props.chartData.xAxisData?.[params.dataIndex], value: params.value })
    }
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
