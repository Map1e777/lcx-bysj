import * as echarts from 'echarts'

const theme = {
  color: ['#4a90d9', '#e8864a', '#3db87a', '#9b59b6', '#d4952b', '#5dade2'],
  backgroundColor: 'transparent',
  textStyle: {
    color: '#5a6d80'
  },
  title: {
    textStyle: { color: '#2c3e50' }
  },
  legend: {
    textStyle: { color: '#5a6d80' }
  },
  tooltip: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#dce3ea',
    textStyle: { color: '#2c3e50' }
  },
  categoryAxis: {
    axisLabel: { color: '#7a8ea0' },
    axisLine: { lineStyle: { color: '#dce3ea' } },
    splitLine: { lineStyle: { color: '#eef2f6' } }
  },
  valueAxis: {
    axisLabel: { color: '#7a8ea0' },
    axisLine: { lineStyle: { color: '#dce3ea' } },
    splitLine: { lineStyle: { color: '#eef2f6' } }
  },
  geo: {
    itemStyle: {
      areaColor: '#dce3ea',
      borderColor: '#b8c4cf'
    },
    emphasis: {
      itemStyle: { areaColor: '#b8d4ec' },
      label: { color: '#2c3e50' }
    },
    label: { color: '#5a6d80' }
  }
}

echarts.registerTheme('neumorphism', theme)

export default 'neumorphism'
