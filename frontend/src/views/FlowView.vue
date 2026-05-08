<template>
  <div class="page-shell">
    <div class="page-header">
      <div>
        <h1 class="page-title">文旅客流分析</h1>
        <div class="page-subtitle">围绕“游客从哪来、去哪玩、住哪里”构建流量分析视图。</div>
      </div>
      <ScreenFilterBar v-model="filters" :regions="regions" :ranges="ranges" @change="loadData" />
    </div>

    <div v-if="focusScenic" class="focus-banner">
      当前联动景区：{{ focusScenic }}，已自动带入所属区县筛选。
    </div>

    <div class="stats-grid">
      <StatCard
        v-for="item in summary"
        :key="item.label"
        :label="item.label"
        :value="item.value"
        :trend="item.trend"
        :tip="item.tip"
        :type="item.type"
      />
    </div>

    <div class="panel-grid">
      <PanelCard class="span-6" title="分时客流趋势" subtitle="分时趋势与同比对照">
        <BaseChart :option="trendOption" />
      </PanelCard>

      <PanelCard class="span-6" title="游客来源地画像" subtitle="来源省份分布">
        <BaseChart :option="profileOption" />
      </PanelCard>

      <PanelCard class="span-7" title="景区热力分布" subtitle="点击景区可联动突出当前关注目标">
        <BaseChart :option="heatmapOption" tall @chart-click="handleHeatmapClick" />
      </PanelCard>

      <PanelCard class="span-5" title="住宿承载情况" subtitle="重点区县入住率">
        <el-table :data="hotel" height="340" style="width: 100%;">
          <el-table-column prop="region" label="区域" />
          <el-table-column prop="occupancy" label="入住率" />
          <el-table-column prop="capacity" label="可接待房间" />
        </el-table>
      </PanelCard>

      <PanelCard class="span-4" title="游客年龄结构" subtitle="年龄段画像">
        <BaseChart :option="ageOption" />
      </PanelCard>

      <PanelCard class="span-4" title="出游偏好" subtitle="兴趣标签分布">
        <BaseChart :option="preferenceOption" />
      </PanelCard>

      <PanelCard class="span-4" title="停留时长" subtitle="游客停留周期">
        <BaseChart :option="stayOption" />
      </PanelCard>

      <PanelCard class="span-12" title="热门游玩线路" subtitle="游客迁徙与路线偏好">
        <BaseChart :option="routeOption" />
      </PanelCard>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseChart from '../components/BaseChart.vue'
import PanelCard from '../components/PanelCard.vue'
import ScreenFilterBar from '../components/ScreenFilterBar.vue'
import StatCard from '../components/StatCard.vue'
import { registerChongqingMap } from '../utils/registerMap'
import {
  getFlowHeatmap,
  getFlowHotel,
  getFlowPortrait,
  getFlowProfile,
  getFlowRoute,
  getFlowSummary,
  getFlowTrend,
  getRanges,
  getRegions
} from '../api/dashboard'

registerChongqingMap()

const route = useRoute()
const router = useRouter()
const filters = ref({ range: route.query.range || 'today', region: route.query.region || 'all' })
const regions = ref([])
const ranges = ref([])
const summary = ref([])
const trend = ref([])
const profile = ref([])
const portrait = ref({ age: [], preference: [], stay: [] })
const heatmap = ref([])
const hotel = ref([])
const routes = ref([])
const focusScenic = ref(route.query.scenic || '')

const params = computed(() => ({ range: filters.value.range, region: filters.value.region }))

const trendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#9ec4e6' } },
  grid: { left: 24, right: 20, top: 20, bottom: 20 },
  xAxis: { type: 'category', data: trend.value.map((item) => item.time), axisLabel: { color: '#9ec4e6' } },
  yAxis: { type: 'value', axisLabel: { color: '#9ec4e6' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
  series: [
    { name: '当前客流', type: 'line', data: trend.value.map((item) => item.value), smooth: true, areaStyle: { color: 'rgba(46, 197, 255, 0.18)' }, lineStyle: { color: '#2ec5ff', width: 3 } },
    { name: '同比参考', type: 'line', data: trend.value.map((item) => item.yoy), smooth: true, lineStyle: { color: '#ffb85c', width: 2, type: 'dashed' } }
  ]
}))

const profileOption = computed(() => ({
  tooltip: { trigger: 'item' },
  xAxis: { type: 'category', data: profile.value.map((item) => item.name), axisLabel: { color: '#9ec4e6' } },
  yAxis: { type: 'value', axisLabel: { color: '#9ec4e6' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
  series: [{ type: 'bar', data: profile.value.map((item) => item.value), itemStyle: { color: '#ffb85c', borderRadius: [8, 8, 0, 0] } }]
}))

const heatmapOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: (params) => {
      const d = params.data || {}
      if (d.heat !== undefined) {
        return `${d.name}<br/>热度 ${d.heat}<br/>区县 ${d.region}<br/>拥挤等级 ${d.crowdLevel}`
      }
      return params.name
    }
  },
  geo: {
    map: 'chongqing',
    roam: true,
    zoom: 1.1,
    label: { show: true, color: '#9ec4e6', fontSize: 9 },
    emphasis: {
      label: { color: '#fff' },
      itemStyle: { areaColor: '#1a4a7a' }
    },
    itemStyle: {
      areaColor: '#0d2b4e',
      borderColor: '#1e5a8a',
      borderWidth: 1
    }
  },
  series: [
    {
      type: 'effectScatter',
      coordinateSystem: 'geo',
      data: heatmap.value.map((item) => ({
        ...item,
        value: [item.lng || 106.55, item.lat || 29.56, item.heat]
      })),
      symbolSize: (value) => 14 + (value[2] || 0) / 5,
      rippleEffect: { scale: 3, brushType: 'stroke' },
      label: {
        show: true,
        formatter: ({ data }) => `${data.name}`,
        color: '#e6f4ff',
        fontSize: 11,
        position: 'right'
      },
      itemStyle: {
        color: ({ data }) => {
          if (data.name === focusScenic.value) return '#ffb85c'
          if (data.crowdLevel === '红色拥挤') return '#ff4d4f'
          if (data.crowdLevel === '橙色预警') return '#ff8c00'
          return '#2ec5ff'
        },
        shadowBlur: 18,
        shadowColor: 'rgba(46, 197, 255, 0.35)'
      }
    }
  ]
}))

const ageOption = computed(() => ({
  tooltip: { trigger: 'item' },
  series: [{ type: 'pie', radius: ['42%', '68%'], data: portrait.value.age, label: { color: '#d9ecff' } }]
}))

const preferenceOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 24, right: 20, top: 20, bottom: 20 },
  xAxis: { type: 'value', axisLabel: { color: '#9ec4e6' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
  yAxis: { type: 'category', data: portrait.value.preference.map((item) => item.name), axisLabel: { color: '#9ec4e6' } },
  series: [{ type: 'bar', data: portrait.value.preference.map((item) => item.value), itemStyle: { color: '#25c685', borderRadius: [0, 8, 8, 0] } }]
}))

const stayOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: portrait.value.stay.map((item) => item.name), axisLabel: { color: '#9ec4e6' } },
  yAxis: { type: 'value', axisLabel: { color: '#9ec4e6' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
  series: [{ type: 'bar', data: portrait.value.stay.map((item) => item.value), itemStyle: { color: '#7a9cff', borderRadius: [8, 8, 0, 0] } }]
}))

const routeOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 24, right: 20, top: 20, bottom: 24 },
  xAxis: { type: 'category', data: routes.value.map((item) => item.name), axisLabel: { color: '#9ec4e6', interval: 0, rotate: 10 } },
  yAxis: { type: 'value', axisLabel: { color: '#9ec4e6' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
  series: [
    {
      type: 'bar',
      data: routes.value.map((item) => item.transfer || 0),
      itemStyle: { color: '#25c685', borderRadius: [8, 8, 0, 0] },
      label: {
        show: true,
        position: 'top',
        color: '#d9ecff',
        formatter: ({ dataIndex }) => routes.value[dataIndex]?.score || ''
      }
    }
  ]
}))

const loadMeta = async () => {
  const [regionRes, rangeRes] = await Promise.all([getRegions(), getRanges()])
  regions.value = regionRes.data.data
  ranges.value = rangeRes.data.data
}

const loadData = async () => {
  const [summaryRes, trendRes, profileRes, portraitRes, heatmapRes, hotelRes, routeRes] = await Promise.all([
    getFlowSummary(params.value),
    getFlowTrend(params.value),
    getFlowProfile(params.value),
    getFlowPortrait(params.value),
    getFlowHeatmap(params.value),
    getFlowHotel(params.value),
    getFlowRoute(params.value)
  ])
  summary.value = summaryRes.data.data
  trend.value = trendRes.data.data
  profile.value = profileRes.data.data
  portrait.value = portraitRes.data.data
  heatmap.value = heatmapRes.data.data
  hotel.value = hotelRes.data.data
  routes.value = routeRes.data.data
}

const handleHeatmapClick = (chartParams) => {
  if (!chartParams?.data?.name) return
  focusScenic.value = chartParams.data.name
  router.replace({ query: { ...route.query, scenic: chartParams.data.name, region: chartParams.data.region } })
}

watch(
  () => route.query,
  (query) => {
    filters.value = {
      range: query.range || 'today',
      region: query.region || 'all'
    }
    focusScenic.value = query.scenic || ''
    loadData()
  }
)

onMounted(async () => {
  await loadMeta()
  await loadData()
})
</script>
