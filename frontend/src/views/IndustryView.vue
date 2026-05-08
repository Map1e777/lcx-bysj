<template>
  <div class="page-shell">
    <div class="page-header">
      <div>
        <h1 class="page-title">文旅产业监测</h1>
        <div class="page-subtitle">围绕产业资源一张图、运营状态和公共服务保障开展监测。</div>
      </div>
      <ScreenFilterBar v-model="filters" :regions="regions" :ranges="ranges" @change="loadData">
        <el-select v-model="resourceType" style="width: 140px;" @change="loadData">
          <el-option label="全部类别" value="all" />
          <el-option v-for="item in resourceTypes" :key="item" :label="item" :value="item" />
        </el-select>
      </ScreenFilterBar>
    </div>

    <div class="panel-grid">
      <PanelCard class="span-7" title="产业资源一张图" subtitle="点击资源点位查看详情">
        <BaseChart :option="mapOption" tall @chart-click="handleMapClick" />
      </PanelCard>

      <PanelCard class="span-5" title="资源规模统计" subtitle="核心类别对比">
        <BaseChart :option="summaryOption" />
      </PanelCard>

      <PanelCard class="span-6" title="运营状态监测" subtitle="开放、预约与接待状态">
        <el-table :data="statusData" height="300" style="width: 100%;" @row-click="handleStatusClick">
          <el-table-column prop="name" label="资源名称" />
          <el-table-column prop="category" label="类别" />
          <el-table-column prop="level" label="等级" width="110" />
          <el-table-column prop="status" label="状态" />
          <el-table-column prop="reserveRate" label="预约饱和率" width="120" />
        </el-table>
      </PanelCard>

      <PanelCard class="span-6" title="公共服务保障" subtitle="重点服务能力监测">
        <BaseChart :option="serviceOption" />
      </PanelCard>

      <PanelCard class="span-12" title="资源详情卡" subtitle="点位详情与舆情联动">
        <div class="detail-grid">
          <div class="detail-card">
            <div class="muted-text">当前资源</div>
            <strong>{{ selectedResource.name || '请选择资源点位' }}</strong>
          </div>
          <div class="detail-card">
            <div class="muted-text">类别 / 区县</div>
            <strong>{{ selectedResource.category ? `${selectedResource.category} · ${selectedResource.region}` : '--' }}</strong>
          </div>
          <div class="detail-card">
            <div class="muted-text">等级 / 状态</div>
            <strong>{{ selectedResource.level ? `${selectedResource.level} · ${selectedResource.status}` : '--' }}</strong>
          </div>
          <div class="detail-card">
            <div class="muted-text">服务能力</div>
            <strong>{{ selectedResource.serviceCapacity || '--' }}</strong>
          </div>
        </div>
        <div class="comment-strip">
          <div v-for="item in selectedResource.relatedComments || []" :key="item" class="focus-banner">{{ item }}</div>
        </div>
        <div class="detail-actions">
          <el-button type="primary" @click="goOpinion">查看关联舆情</el-button>
          <span class="muted-text">将带入当前区县筛选，便于对照服务口碑和整改进展。</span>
        </div>
      </PanelCard>

      <PanelCard class="span-12" title="区县对比分析" subtitle="文旅资源和服务能力差异">
        <BaseChart :option="compareOption" />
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
import { registerChongqingMap } from '../utils/registerMap'
import {
  getConfigDictionary,
  getIndustryCompare,
  getIndustryMap,
  getIndustryService,
  getIndustryStatus,
  getIndustrySummary,
  getRanges,
  getRegions
} from '../api/dashboard'

registerChongqingMap()

const route = useRoute()
const router = useRouter()
const filters = ref({ range: route.query.range || 'today', region: route.query.region || 'all' })
const regions = ref([])
const ranges = ref([])
const resourceType = ref('all')
const resourceTypes = ref([])
const mapData = ref([])
const summaryData = ref([])
const statusData = ref([])
const serviceData = ref([])
const compareData = ref([])
const selectedResource = ref({})

const params = computed(() => ({ range: filters.value.range, region: filters.value.region, type: resourceType.value }))

const mapOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: (params) => {
      const d = params.data || {}
      if (d.category) {
        return `${d.name}<br/>${d.category} · ${d.region}<br/>等级 ${d.level}<br/>预约 ${d.reserveRate}`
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
      type: 'scatter',
      coordinateSystem: 'geo',
      data: mapData.value.map((item) => ({ ...item, value: [item.lng || 106.55, item.lat || 29.55, item.resources] })),
      symbolSize: (value) => 12 + (value[2] || 0) / 4,
      label: {
        show: true,
        formatter: ({ data }) => `${data.name}`,
        color: '#e6f4ff',
        fontSize: 10,
        position: 'right'
      },
      itemStyle: {
        color: ({ data }) => (data.id === selectedResource.value.id ? '#ffb85c' : '#2ec5ff'),
        shadowBlur: 18,
        shadowColor: 'rgba(46, 197, 255, 0.35)'
      }
    }
  ]
}))

const summaryOption = computed(() => ({
  tooltip: { trigger: 'item' },
  series: [{ type: 'pie', radius: ['36%', '68%'], data: summaryData.value.map((item) => ({ name: item.name, value: item.value })), label: { color: '#d9ecff' } }]
}))

const serviceOption = computed(() => {
  if (!serviceData.value.length) return {}
  return {
    radar: {
      indicator: serviceData.value.map((item) => ({ name: item.name, max: 100 })),
      axisName: { color: '#9ec4e6' }
    },
    series: [{
      type: 'radar',
      data: [{
        value: serviceData.value.map((item) => item.score),
        areaStyle: { color: 'rgba(46, 197, 255, 0.2)' },
        lineStyle: { color: '#2ec5ff' }
      }]
    }]
  }
})

const compareOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#9ec4e6' } },
  grid: { left: 24, right: 20, top: 24, bottom: 20 },
  xAxis: { type: 'category', data: compareData.value.map((item) => item.region), axisLabel: { color: '#9ec4e6' } },
  yAxis: { type: 'value', axisLabel: { color: '#9ec4e6' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
  series: [
    { name: '资源密度', type: 'bar', data: compareData.value.map((item) => item.resourceDensity), itemStyle: { color: '#2ec5ff', borderRadius: [8, 8, 0, 0] } },
    { name: '服务覆盖率', type: 'line', smooth: true, data: compareData.value.map((item) => item.serviceCoverage), lineStyle: { color: '#25c685', width: 3 } },
    { name: '均衡度', type: 'line', smooth: true, data: compareData.value.map((item) => item.balanceScore), lineStyle: { color: '#ffb85c', width: 3 } }
  ]
}))

const loadMeta = async () => {
  const [regionRes, rangeRes, dictionaryRes] = await Promise.all([getRegions(), getRanges(), getConfigDictionary()])
  regions.value = regionRes.data.data
  ranges.value = rangeRes.data.data
  resourceTypes.value = dictionaryRes.data.data.resourceTypes || []
}

const loadData = async () => {
  const [mapRes, summaryRes, statusRes, serviceRes, compareRes] = await Promise.all([
    getIndustryMap(params.value),
    getIndustrySummary(params.value),
    getIndustryStatus(params.value),
    getIndustryService(params.value),
    getIndustryCompare(params.value)
  ])
  mapData.value = mapRes.data.data
  summaryData.value = summaryRes.data.data
  statusData.value = statusRes.data.data
  serviceData.value = serviceRes.data.data
  compareData.value = compareRes.data.data
  if (!selectedResource.value.id) {
    selectedResource.value = statusData.value[0] || {}
  } else {
    selectedResource.value = statusData.value.find((item) => item.id === selectedResource.value.id) || statusData.value[0] || {}
  }
}

const handleMapClick = (chartParams) => {
  if (!chartParams?.data?.id) return
  selectedResource.value = chartParams.data
  filters.value = { ...filters.value, region: chartParams.data.region }
  router.replace({ query: { ...route.query, region: chartParams.data.region } })
}

const handleStatusClick = (row) => {
  selectedResource.value = row
}

const goOpinion = () => {
  router.push({
    path: '/opinion',
    query: {
      region: selectedResource.value.region || filters.value.region,
      range: filters.value.range
    }
  })
}

watch(
  () => route.query,
  (query) => {
    filters.value = { range: query.range || 'today', region: query.region || 'all' }
    loadData()
  }
)

onMounted(async () => {
  await loadMeta()
  await loadData()
})
</script>
