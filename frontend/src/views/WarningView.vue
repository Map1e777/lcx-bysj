<template>
  <div class="page-shell">
    <div class="page-header">
      <div>
        <h1 class="page-title">预警中心</h1>
        <div class="page-subtitle">集中展示客流、预约、舆情和公共服务预警，支撑闭环治理。</div>
      </div>
      <ScreenFilterBar v-model="filters" :regions="regions" :ranges="ranges" @change="loadData">
        <el-select v-model="level" style="width: 120px;" @change="loadData">
          <el-option label="全部等级" value="all" />
          <el-option label="高预警" value="high" />
          <el-option label="中预警" value="medium" />
          <el-option label="低预警" value="low" />
        </el-select>
        <el-select v-model="type" style="width: 140px;" @change="loadData">
          <el-option label="全部类型" value="all" />
          <el-option v-for="item in typeOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <el-select v-model="status" style="width: 130px;" @change="loadData">
          <el-option label="全部状态" value="all" />
          <el-option label="待处置" value="待处置" />
          <el-option label="处理中" value="处理中" />
          <el-option label="待复核" value="待复核" />
          <el-option label="已完成" value="已完成" />
        </el-select>
      </ScreenFilterBar>
    </div>

    <div class="stats-grid">
      <StatCard label="预警总量" :value="summary.total || 0" trend="实时滚动" tip="当前筛选结果" type="warning" />
      <StatCard label="高预警" :value="summary.high || 0" trend="优先处置" tip="影响较大事件" type="danger" />
      <StatCard label="中预警" :value="summary.medium || 0" trend="持续跟踪" tip="需要关注资源承载" type="warning" />
      <StatCard label="低预警" :value="summary.low || 0" trend="观察中" tip="适合复盘总结" type="success" />
    </div>

    <div class="panel-grid">
      <PanelCard class="span-7" title="预警事件列表" subtitle="支持点击查看详情">
        <el-table :data="warnings" height="360" style="width: 100%;" @row-click="handleRowClick">
          <el-table-column prop="time" label="时间" width="90" />
          <el-table-column prop="region" label="区县" width="100" />
          <el-table-column prop="type" label="类型" width="110" />
          <el-table-column prop="title" label="事件" min-width="220" />
          <el-table-column prop="status" label="状态" width="100" />
        </el-table>
      </PanelCard>

      <PanelCard class="span-5" title="预警详情" subtitle="处置建议与影响评估">
        <div v-if="activeWarning" class="info-grid">
          <div class="info-item">
            <div class="muted-text">事件编号</div>
            <div style="margin-top: 8px; font-weight: 600;">{{ activeWarning.id }}</div>
          </div>
          <div class="info-item">
            <div class="muted-text">影响对象</div>
            <div style="margin-top: 8px; font-weight: 600;">{{ activeWarning.target }}</div>
          </div>
          <div class="info-item">
            <div class="muted-text">监测来源</div>
            <div style="margin-top: 8px;">{{ activeWarning.source }}</div>
          </div>
          <div class="info-item">
            <div class="muted-text">当前状态</div>
            <div style="margin-top: 8px;">{{ activeWarning.status }}</div>
          </div>
          <div class="info-item" style="grid-column: 1 / -1;">
            <div class="muted-text">影响说明</div>
            <div style="margin-top: 8px; line-height: 1.6;">{{ activeWarning.impact }}</div>
          </div>
          <div class="info-item" style="grid-column: 1 / -1;">
            <div class="muted-text">建议措施</div>
            <div style="margin-top: 8px; line-height: 1.6;">{{ activeWarning.suggestion }}</div>
          </div>
        </div>
        <div class="detail-actions" style="margin-top: 14px;">
          <el-button type="warning" @click="updateStatus('处理中')">标记处理中</el-button>
          <el-button type="success" @click="updateStatus('已完成')">标记已完成</el-button>
        </div>
      </PanelCard>

      <PanelCard class="span-6" title="处置状态记录" subtitle="问题闭环时间线">
        <el-timeline>
          <el-timeline-item
            v-for="item in activeWarning?.logs || []"
            :key="`${item.time}-${item.action}`"
            :timestamp="item.time"
            placement="top"
          >
            <div style="font-weight: 600;">{{ item.action }} · {{ item.operator }}</div>
            <div class="muted-text" style="margin-top: 6px;">{{ item.note }}</div>
          </el-timeline-item>
        </el-timeline>
      </PanelCard>

      <PanelCard class="span-6" title="复盘结果查看" subtitle="处理前后关键指标变化">
        <BaseChart :option="replayOption" />
        <div class="focus-banner" style="margin-top: 12px;">
          {{ activeWarning?.replay?.conclusion || '当前暂无复盘结果。' }}
        </div>
      </PanelCard>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import BaseChart from '../components/BaseChart.vue'
import PanelCard from '../components/PanelCard.vue'
import ScreenFilterBar from '../components/ScreenFilterBar.vue'
import StatCard from '../components/StatCard.vue'
import { getRanges, getRegions, getWarningDetail, getWarningList, getWarningSummary, handleWarning } from '../api/dashboard'

const route = useRoute()
const filters = ref({ range: route.query.range || 'today', region: route.query.region || 'all' })
const regions = ref([])
const ranges = ref([])
const level = ref('all')
const type = ref('all')
const status = ref('all')
const warnings = ref([])
const summary = ref({})
const activeWarning = ref(null)

const typeOptions = ['客流预警', '住宿预警', '舆情预警', '预约预警', '口碑回升', '服务预警']

const replayOption = computed(() => {
  const before = activeWarning.value?.replay?.before || []
  const after = activeWarning.value?.replay?.after || []
  const labels = before.map((item) => item.label)
  const parseMetric = (value) => Number(String(value).replace(/[^\d.]/g, '')) || 0

  return {
    tooltip: { trigger: 'axis' },
    legend: { textStyle: { color: '#9ec4e6' } },
    grid: { left: 24, right: 20, top: 20, bottom: 20 },
    xAxis: { type: 'category', data: labels, axisLabel: { color: '#9ec4e6' } },
    yAxis: { type: 'value', axisLabel: { color: '#9ec4e6' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
    series: [
      { name: '处置前', type: 'bar', data: before.map((item) => parseMetric(item.value)), itemStyle: { color: '#ff6f72', borderRadius: [8, 8, 0, 0] } },
      { name: '处置后', type: 'bar', data: after.map((item) => parseMetric(item.value)), itemStyle: { color: '#25c685', borderRadius: [8, 8, 0, 0] } }
    ]
  }
})

const loadMeta = async () => {
  const [regionRes, rangeRes] = await Promise.all([getRegions(), getRanges()])
  regions.value = regionRes.data.data
  ranges.value = rangeRes.data.data
}

const loadDetail = async (id) => {
  if (!id) {
    activeWarning.value = warnings.value[0] || null
    return
  }
  const detailRes = await getWarningDetail(id)
  activeWarning.value = detailRes.data.data
}

const loadData = async () => {
  const params = { range: filters.value.range, region: filters.value.region, level: level.value, type: type.value, status: status.value }
  const [listRes, summaryRes] = await Promise.all([getWarningList(params), getWarningSummary(params)])
  warnings.value = listRes.data.data
  summary.value = summaryRes.data.data
  await loadDetail(route.query.id || warnings.value[0]?.id)
}

const handleRowClick = async (row) => {
  await loadDetail(row.id)
}

const updateStatus = async (nextStatus) => {
  if (!activeWarning.value?.id) return
  await handleWarning(activeWarning.value.id, { status: nextStatus, operator: '驾驶舱值班员' })
  ElMessage.success(`已更新为${nextStatus}`)
  await loadData()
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
