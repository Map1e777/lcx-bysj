<template>
  <div ref="chartRef" class="chart-box" :class="{ tall }"></div>
</template>

<script setup>
import * as echarts from 'echarts'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import chartTheme from '../utils/chartTheme'

const props = defineProps({
  option: { type: Object, required: true },
  tall: { type: Boolean, default: false }
})

const emit = defineEmits(['chart-click'])

const chartRef = ref(null)
let chartInstance = null

const handleClick = (params) => {
  emit('chart-click', params)
}

const renderChart = () => {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value, chartTheme)
    chartInstance.on('click', handleClick)
    chartInstance.on('geoselectchanged', (params) => {
      const selected = params.allSelected?.[0]
      const name = selected?.name?.[0]
      if (name) emit('chart-click', { name, componentType: 'geo' })
    })
  }
  if (!props.option || Object.keys(props.option).length === 0) {
    chartInstance.clear()
    return
  }
  chartInstance.setOption(props.option, true)
}

const handleResize = () => {
  if (chartInstance) chartInstance.resize()
}

onMounted(() => {
  renderChart()
  window.addEventListener('resize', handleResize)
})

watch(
  () => props.option,
  () => {
    renderChart()
  },
  { deep: true }
)

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.off('click', handleClick)
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>
