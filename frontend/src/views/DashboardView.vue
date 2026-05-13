<template>
  <div class="page-shell">
    <div class="page-header">
      <div>
        <h1 class="page-title">重庆文旅运行驾驶舱</h1>
        <div class="page-subtitle">聚焦客流态势、产业资源与游客口碑，支撑节假日预警和日常治理。</div>
      </div>
      <ScreenFilterBar v-model="filters" :regions="regions" :ranges="ranges" @change="loadData" />
    </div>

    <div class="stats-grid stats-grid-six">
      <StatCard
        v-for="item in overview"
        :key="item.label"
        :label="item.label"
        :value="item.value"
        :trend="item.trend"
        :tip="item.tip"
        :type="item.type"
      />
    </div>

    <div class="panel-grid">
      <PanelCard class="span-8" title="全市文旅态势总览" subtitle="点击区县气泡可联动刷新">
        <BaseChart :option="mapOption" tall @chart-click="handleRegionClick" />
      </PanelCard>

      <PanelCard class="span-4" title="重点预警播报" subtitle="点击进入对应专题页">
        <div class="rank-list">
          <div
            v-for="warning in warnings"
            :key="warning.id"
            class="rank-item"
            style="cursor: pointer;"
            @click="goWarningTarget(warning)"
          >
            <div>
              <div style="font-weight: 600;">{{ warning.title }}</div>
              <div class="muted-text" style="margin-top: 4px;">{{ warning.region }} · {{ warning.time }}</div>
            </div>
            <span :class="warning.levelClass">{{ warning.levelText }}</span>
          </div>
        </div>
      </PanelCard>

      <PanelCard class="span-6" title="实时趋势区" subtitle="客流、预约和舆情波动">
        <BaseChart :option="realtimeOption" />
      </PanelCard>

      <PanelCard class="span-3" title="热门景区排行" subtitle="点击进入客流专题">
        <div class="rank-list">
          <div v-for="item in ranks.hotScenic" :key="item.name" class="rank-item" style="cursor: pointer;" @click="goFlowByScenic(item)">
            <span>{{ item.name }}</span>
            <span style="font-weight: 700; color: var(--accent-warm);">{{ item.heat }}</span>
          </div>
        </div>
      </PanelCard>

      <PanelCard class="span-3" title="区县增长排行" subtitle="近周期客流增速">
        <div class="rank-list">
          <div v-for="item in ranks.growthRegions" :key="item.name" class="rank-item">
            <span>{{ item.name }}</span>
            <span style="font-weight: 700; color: var(--success);">{{ item.value }}</span>
          </div>
        </div>
      </PanelCard>

      <PanelCard class="span-6" title="舆情口碑概况" subtitle="游客感知温度">
        <BaseChart :option="opinionOption" />
      </PanelCard>

      <PanelCard class="span-6" title="投诉热点点位" subtitle="点击进入舆情专题">
        <div class="rank-list">
          <div
            v-for="item in ranks.complaintSpots"
            :key="item.name"
            class="rank-item"
            style="cursor: pointer;"
            @click="goOpinionBySpot(item)"
          >
            <span>{{ item.name }}</span>
            <span style="font-weight: 700; color: var(--danger);">{{ item.value }}</span>
          </div>
        </div>
      </PanelCard>

    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseChart from '../components/BaseChart.vue'
import PanelCard from '../components/PanelCard.vue'
import ScreenFilterBar from '../components/ScreenFilterBar.vue'
import StatCard from '../components/StatCard.vue'
import { registerChongqingMap } from '../utils/registerMap'
import {
  getDashboardKpi,
  getDashboardMap,
  getDashboardRanks,
  getDashboardRealtime,
  getOverview,
  getOpinionSummary,
  getRanges,
  getRegions,
  getWarnings
} from '../api/dashboard'

registerChongqingMap()

const router = useRouter()
const filters = ref({ range: 'today', region: 'all' })
const regions = ref([])
const ranges = ref([])
const overview = ref([])
const mapData = ref([])
const warnings = ref([])
const realtimeSeries = ref([])
const opinionSummary = ref({})
const kpi = ref({})
const ranks = ref({ hotScenic: [], growthRegions: [], complaintSpots: [] })

const params = computed(() => ({
  range: filters.value.range,
  region: filters.value.region
}))

const mapOption = computed(() => {
  const regionHeatMap = {}
  mapData.value.forEach((item) => { regionHeatMap[item.name] = item })

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        const d = params.data || {}
        if (d.heat !== undefined) {
          return `${d.name}<br/>热度 ${d.heat}<br/>游客规模 ${d.tourists}万<br/>资源 ${d.resources}`
        }
        const info = regionHeatMap[params.name]
        if (info) {
          return `${info.name}<br/>热度 ${info.heat}<br/>游客规模 ${info.tourists}万<br/>资源 ${info.resources}`
        }
        return params.name
      }
    },
    geo: {
      map: 'chongqing',
      roam: true,
      zoom: 1.1,
      selectedMode: 'single',
      label: {
        show: true,
        color: '#7a8ea0',
        fontSize: 10
      },
      emphasis: {
        label: { color: '#fff', fontSize: 12 },
        itemStyle: { areaColor: '#b8d4ec' }
      },
      select: {
        label: { color: '#fff' },
        itemStyle: { areaColor: '#a3c9e8' }
      },
      itemStyle: {
        areaColor: '#dce3ea',
        borderColor: '#b8c4cf',
        borderWidth: 1
      },
      regions: mapData.value
        .filter((item) => item.name === filters.value.region)
        .map((item) => ({
          name: item.name,
          itemStyle: { areaColor: '#b8d4ec' },
          label: { color: '#e8864a' }
        }))
    },
    series: [
      {
        type: 'scatter',
        coordinateSystem: 'geo',
        data: mapData.value.map((item) => ({
          ...item,
          value: [item.lng || 106.55, item.lat || 29.56, item.heat]
        })),
        symbolSize: (value) => 16 + (value[2] || 0) / 3,
        label: {
          show: true,
          formatter: ({ data }) => `${data.heat}`,
          color: '#2c3e50',
          fontSize: 11,
          position: 'right'
        },
        itemStyle: {
          color: ({ data }) => (data.name === filters.value.region ? '#e8864a' : '#4a90d9'),
          shadowBlur: 18,
          shadowColor: 'rgba(74, 144, 217, 0.35)'
        }
      },
      {
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: mapData.value
          .filter((item) => item.warnings > 0)
          .map((item) => ({ ...item, value: [item.lng || 106.55, item.lat || 29.56, item.warnings] })),
        rippleEffect: { scale: 4 },
        symbolSize: 14,
        itemStyle: { color: '#e8864a' }
      }
    ]
  }
})

const realtimeOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#7a8ea0' } },
  grid: { left: 24, right: 20, top: 24, bottom: 20 },
  xAxis: { type: 'category', data: realtimeSeries.value.map((item) => item.time), axisLabel: { color: '#7a8ea0' } },
  yAxis: [
    {
      type: 'value',
      axisLabel: { color: '#7a8ea0' },
      splitLine: { lineStyle: { color: '#eef2f6' } }
    },
    {
      type: 'value',
      axisLabel: { color: '#7a8ea0', formatter: '{value}%' }
    }
  ],
  series: [
    {
      name: '客流',
      type: 'line',
      smooth: true,
      data: realtimeSeries.value.map((item) => item.flow),
      lineStyle: { color: '#4a90d9', width: 3 },
      areaStyle: { color: 'rgba(74, 144, 217, 0.15)' }
    },
    {
      name: '预约率',
      type: 'line',
      smooth: true,
      yAxisIndex: 1,
      data: realtimeSeries.value.map((item) => item.booking),
      lineStyle: { color: '#e8864a', width: 2 }
    },
    {
      name: '舆情波动',
      type: 'bar',
      data: realtimeSeries.value.map((item) => item.opinion),
      itemStyle: { color: '#e05555', borderRadius: [6, 6, 0, 0] }
    }
  ]
}))

const opinionOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0, textStyle: { color: '#7a8ea0' } },
  series: [
    {
      type: 'pie',
      radius: ['48%', '72%'],
      data: [
        { name: '好评', value: opinionSummary.value.positive || 0 },
        { name: '中评', value: opinionSummary.value.neutral || 0 },
        { name: '差评', value: opinionSummary.value.negative || 0 }
      ],
      label: { color: '#2c3e50' },
      itemStyle: { borderColor: '#e8eef5', borderWidth: 4 }
    }
  ]
}))

const normalizeWarnings = (items) => items.map((item) => ({
  ...item,
  levelClass: item.level === 'high' ? 'tag-danger' : item.level === 'medium' ? 'tag-warning' : 'tag-success',
  levelText: item.level === 'high' ? '高预警' : item.level === 'medium' ? '中预警' : '低预警'
}))

const warningRouteMap = {
  客流预警: '/flow',
  住宿预警: '/flow',
  预约预警: '/flow',
  舆情预警: '/opinion',
  口碑回升: '/opinion',
  服务预警: '/industry'
}

const loadMeta = async () => {
  const [regionRes, rangeRes] = await Promise.all([getRegions(), getRanges()])
  regions.value = regionRes.data.data
  ranges.value = rangeRes.data.data
}

const loadData = async () => {
  const [overviewRes, mapRes, warningRes, realtimeRes, opinionRes, kpiRes, rankRes] = await Promise.all([
    getOverview(params.value),
    getDashboardMap(params.value),
    getWarnings(params.value),
    getDashboardRealtime(params.value),
    getOpinionSummary(params.value),
    getDashboardKpi(params.value),
    getDashboardRanks(params.value)
  ])
  overview.value = overviewRes.data.data
  mapData.value = mapRes.data.data
  warnings.value = normalizeWarnings(warningRes.data.data)
  realtimeSeries.value = realtimeRes.data.data
  opinionSummary.value = opinionRes.data.data
  kpi.value = kpiRes.data.data
  ranks.value = rankRes.data.data
}

const handleRegionClick = (chartParams) => {
  const name = chartParams?.data?.name || chartParams?.name
  if (!name) return
  filters.value = { ...filters.value, region: name }
  loadData()
}

const goFlowByScenic = (item) => {
  router.push({
    path: '/flow',
    query: { region: item.region || filters.value.region, range: filters.value.range, scenic: item.name }
  })
}

const goOpinionBySpot = (item) => {
  router.push({
    path: '/opinion',
    query: { region: item.region || filters.value.region, range: filters.value.range }
  })
}

const goWarningTarget = (warning) => {
  const path = warningRouteMap[warning.type] || '/warning'
  const query = { region: warning.region || filters.value.region, range: filters.value.range, warningId: warning.id }

  if (path === '/opinion') {
    query.sentiment = 'negative'
  }

  router.push({ path, query })
}

onMounted(async () => {
  await loadMeta()
  await loadData()
})
</script>
