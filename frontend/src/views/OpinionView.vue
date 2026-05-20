<template>
  <div class="page-shell">
    <div class="page-header">
      <div>
        <h1 class="page-title">文旅舆情分析</h1>
        <div class="page-subtitle">围绕游客反馈、情绪波动和整改闭环进行实时监测。</div>
      </div>
      <ScreenFilterBar v-model="filters" :regions="regions" :ranges="ranges" @change="loadData">
        <el-select v-model="sentiment" style="width: 140px;" @change="loadData">
          <el-option label="全部情感" value="all" />
          <el-option label="好评" value="positive" />
          <el-option label="中评" value="neutral" />
          <el-option label="差评" value="negative" />
        </el-select>
      </ScreenFilterBar>
    </div>

    <div v-if="issueFilter !== 'all'" class="focus-banner">
      当前问题联动：{{ issueFilter }}，评论列表与区域分布已自动筛选。
    </div>

    <div class="stats-grid stats-grid-six">
      <StatCard
        v-for="item in statCards"
        :key="item.label"
        :label="item.label"
        :value="item.value"
        :trend="item.trend"
        :tip="item.tip"
        :type="item.type"
      />
    </div>

    <div class="panel-grid">
      <PanelCard class="span-6" title="情感趋势" subtitle="好评、中评、差评和敏感词波动">
        <BaseChart :option="trendOption" />
      </PanelCard>

      <PanelCard class="span-6" title="问题分类排行" subtitle="点击主题联动评论清单">
        <BaseChart :option="categoryOption" @chart-click="handleCategoryClick" />
      </PanelCard>

      <PanelCard class="span-4" title="高频词画像" subtitle="游客评论关键词">
        <WordCloudList :items="wordcloud" />
      </PanelCard>

      <PanelCard class="span-4" title="问题区域分布" subtitle="对应区县热点">
        <BaseChart :option="issueRegionOption" />
      </PanelCard>

      <PanelCard class="span-4" title="舆情简报结论" subtitle="重点问题自动摘要">
        <div class="rank-list">
          <div v-for="item in report.highlights" :key="item" class="focus-banner">{{ item }}</div>
        </div>
      </PanelCard>

      <PanelCard class="span-12" title="整改跟踪" subtitle="责任单位、进度与到期时间">
        <el-table :data="rectification" height="200" style="width: 100%;">
          <el-table-column prop="target" label="对象" />
          <el-table-column prop="issue" label="问题" />
          <el-table-column prop="status" label="状态" />
          <el-table-column prop="owner" label="责任单位" />
          <el-table-column prop="dueDate" label="到期时间" width="130" />
        </el-table>
      </PanelCard>

      <PanelCard class="span-12" title="评论样本清单" subtitle="支持按区县、情感和问题类型筛选">
        <el-table :data="comments" height="320" style="width: 100%;">
          <el-table-column prop="time" label="时间" width="170" />
          <el-table-column prop="region" label="区县" width="120" />
          <el-table-column prop="scenic" label="景区/商圈" width="150" />
          <el-table-column prop="score" label="评分" width="80" />
          <el-table-column prop="issue" label="问题标签" width="120" />
          <el-table-column prop="content" label="评论内容" min-width="320" />
        </el-table>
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
import WordCloudList from '../components/WordCloudList.vue'
import {
  getOpinionCategory,
  getOpinionComments,
  getOpinionIssueRegions,
  getOpinionRectification,
  getOpinionReport,
  getOpinionSummary,
  getOpinionTrend,
  getOpinionWordcloud,
  getRanges,
  getRegions
} from '../api/dashboard'

const route = useRoute()
const router = useRouter()
const filters = ref({ range: route.query.range || 'today', region: route.query.region || 'all' })
const regions = ref([])
const ranges = ref([])
const sentiment = ref(route.query.sentiment || 'all')
const issueFilter = ref(route.query.issue || 'all')
const summary = ref({})
const trend = ref([])
const category = ref([])
const wordcloud = ref([])
const comments = ref([])
const issueRegions = ref([])
const report = ref({ highlights: [] })
const rectification = ref([])

const params = computed(() => ({
  range: filters.value.range,
  region: filters.value.region,
  sentiment: sentiment.value,
  issue: issueFilter.value
}))

const statCards = computed(() => [
  { label: '评论总量', value: summary.value.total || 0, trend: '滚动归集', tip: '近24小时评论采集量', type: 'success' },
  { label: '好评率', value: `${summary.value.positive || 0}%`, trend: '+2.1%', tip: '游客正向口碑占比', type: 'success' },
  { label: '中评率', value: `${summary.value.neutral || 0}%`, trend: '稳定', tip: '主要为体验建议类反馈', type: 'warning' },
  { label: '差评率', value: `${summary.value.negative || 0}%`, trend: '+1.8%', tip: '需重点关注服务问题', type: 'danger' },
  { label: '敏感词命中', value: summary.value.sensitiveHits || 0, trend: '重点监测', tip: '价格、排队、停车等关键词', type: 'warning' },
  { label: '整改完成率', value: `${summary.value.rectificationRate || 0}%`, trend: '闭环跟踪', tip: '已完成事项占比', type: 'success' }
])

const trendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#7a8ea0' } },
  grid: { left: 24, right: 20, top: 20, bottom: 20 },
  xAxis: { type: 'category', data: trend.value.map((item) => item.time), axisLabel: { color: '#7a8ea0' } },
  yAxis: [
    { type: 'value', axisLabel: { color: '#7a8ea0' }, splitLine: { lineStyle: { color: '#eef2f6' } } },
    { type: 'value', axisLabel: { color: '#7a8ea0' } }
  ],
  series: [
    { name: '好评', type: 'line', smooth: true, data: trend.value.map((item) => item.positive), lineStyle: { color: '#3db87a', width: 3 } },
    { name: '中评', type: 'line', smooth: true, data: trend.value.map((item) => item.neutral), lineStyle: { color: '#e8864a', width: 2 } },
    { name: '差评', type: 'line', smooth: true, data: trend.value.map((item) => item.negative), lineStyle: { color: '#e05555', width: 3 } },
    { name: '敏感词命中', type: 'bar', yAxisIndex: 1, data: trend.value.map((item) => item.sensitiveHits), itemStyle: { color: 'rgba(74, 144, 217, 0.6)', borderRadius: [6, 6, 0, 0] } }
  ]
}))

const categoryOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 12, right: 20, top: 20, bottom: 20, containLabel: true },
  xAxis: { type: 'value', axisLabel: { color: '#7a8ea0' }, splitLine: { lineStyle: { color: '#eef2f6' } } },
  yAxis: { type: 'category', data: category.value.map((item) => item.name), axisLabel: { color: '#7a8ea0' } },
  series: [{ type: 'bar', data: category.value.map((item) => item.value), itemStyle: { color: '#e8864a', borderRadius: [0, 8, 8, 0] } }]
}))

const issueRegionOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 12, right: 20, top: 20, bottom: 32, containLabel: true },
  xAxis: {
    type: 'category',
    data: issueRegions.value.map((item) => item.region),
    axisLabel: { color: '#7a8ea0', interval: 0, rotate: 30, fontSize: 11, margin: 12 }
  },
  yAxis: { type: 'value', axisLabel: { color: '#7a8ea0' }, splitLine: { lineStyle: { color: '#eef2f6' } } },
  series: [{ type: 'bar', data: issueRegions.value.map((item) => item.value), itemStyle: { color: '#4a90d9', borderRadius: [8, 8, 0, 0] } }]
}))

const loadMeta = async () => {
  const [regionRes, rangeRes] = await Promise.all([getRegions(), getRanges()])
  regions.value = regionRes.data.data
  ranges.value = rangeRes.data.data
}

const loadData = async () => {
  const [summaryRes, trendRes, categoryRes, wordRes, commentsRes, issueRegionRes, reportRes, rectificationRes] = await Promise.all([
    getOpinionSummary(params.value),
    getOpinionTrend(params.value),
    getOpinionCategory(params.value),
    getOpinionWordcloud(params.value),
    getOpinionComments(params.value),
    getOpinionIssueRegions({ issue: issueFilter.value }),
    getOpinionReport(params.value),
    getOpinionRectification(params.value)
  ])
  summary.value = summaryRes.data.data
  trend.value = trendRes.data.data
  category.value = categoryRes.data.data
  wordcloud.value = wordRes.data.data
  comments.value = commentsRes.data.data
  issueRegions.value = issueRegionRes.data.data
  report.value = reportRes.data.data
  rectification.value = rectificationRes.data.data
}

const handleCategoryClick = (chartParams) => {
  if (!chartParams?.name) return
  issueFilter.value = chartParams.name
  router.replace({ query: { ...route.query, issue: chartParams.name } })
}

watch(
  () => route.query,
  (query) => {
    filters.value = { range: query.range || 'today', region: query.region || 'all' }
    sentiment.value = query.sentiment || 'all'
    issueFilter.value = query.issue || 'all'
    loadData()
  }
)

onMounted(async () => {
  await loadMeta()
  await loadData()
})
</script>
