const seedData = require('../data/mockData')
const queryData = require('../utils/queryData')

const clone = (value) => JSON.parse(JSON.stringify(value))

const state = clone(seedData)

const refreshOverview = () => {
  const opinionSummary = queryData.getOpinionSummary(state, 'all')
  const warningSummary = queryData.summarizeWarnings(state.warningList)

  state.dashboardOverview = state.dashboardOverview.map((item) => {
    if (item.label === '游客总量') return { ...item, value: '131.2万' }
    if (item.label === '景区接待量') return { ...item, value: '47.8万' }
    if (item.label === '住宿入住率') return { ...item, value: '83%' }
    if (item.label === '投诉量') return { ...item, value: String(opinionSummary.complaints) }
    if (item.label === '好评率') return { ...item, value: `${opinionSummary.positive}%` }
    if (item.label === '预警数') return { ...item, value: String(warningSummary.total), trend: `${warningSummary.high}项高预警` }
    return item
  })
}

const refreshRuntimeData = () => {
  state.opinionComments.unshift({
    id: `C${String(state.opinionComments.length + 1).padStart(3, '0')}`,
    region: '渝中区',
    scenic: '洪崖洞',
    score: 4,
    sentiment: 'neutral',
    issue: '排队拥堵',
    time: '2026-05-01 09:36',
    content: '早间秩序好了不少，排队时间比昨晚短。'
  })

  state.flowHeatmap = state.flowHeatmap.map((item) => {
    if (item.name === '洪崖洞') return { ...item, heat: 96 }
    if (item.name === '磁器口') return { ...item, heat: 87 }
    return item
  })

  queryData.recalculateWarnings(state)
  refreshOverview()

  return {
    refreshedAt: '2026-05-01 09:40',
    message: '模拟数据已刷新，已注入最新节假日样本。'
  }
}

const applyWarningStatus = (id, status, note, operator = '驾驶舱值班员') => {
  const warning = state.warningList.find((item) => item.id === id)
  if (!warning) return null

  warning.status = status

  if (!state.warningHandleLogs[id]) {
    state.warningHandleLogs[id] = []
  }

  state.warningHandleLogs[id].push({
    time: '2026-05-01 10:00',
    action: status === '已完成' ? '办结复盘' : status === '处理中' ? '启动处置' : '状态调整',
    operator,
    note: note || '已根据值班调度更新状态。'
  })

  if (status === '已完成' && !state.warningReplay[id]) {
    state.warningReplay[id] = {
      before: [
        { label: '核心风险指标', value: '偏高' },
        { label: '投诉/拥挤水平', value: '明显上升' }
      ],
      after: [
        { label: '核心风险指标', value: '回落至正常' },
        { label: '投诉/拥挤水平', value: '趋于稳定' }
      ],
      conclusion: '处置完成后指标恢复正常，可作为后续节假日处置模板。'
    }
  }

  refreshOverview()
  return warning
}

refreshOverview()

module.exports = {
  getRegions: async () => state.regions,
  getRanges: async () => state.ranges,
  updateRanges: async (items) => {
    if (Array.isArray(items) && items.length) {
      state.ranges = items
    }
    return state.ranges
  },
  getDashboardOverview: async () => state.dashboardOverview,
  getDashboardMap: async ({ region }) => queryData.getRegionMap(state, region),
  getDashboardRealtime: async ({ region }) => queryData.getDashboardRealtime(state, region),
  getDashboardRanks: async ({ region }) => queryData.getDashboardRanks(state, region),
  getDashboardKpi: async (params) => {
    const warnings = queryData.getWarnings(state, params)
    const regionMap = queryData.getRegionMap(state, params.region)
    return {
      warnings: queryData.summarizeWarnings(warnings),
      hotspots: regionMap.map((item) => ({ name: item.name, value: item.heat }))
    }
  },
  getDashboardWarnings: async (params) => queryData.getWarnings(state, params).slice(0, 6),
  getFlowSummary: async () => state.flowSummary,
  getFlowTrend: async ({ region }) => queryData.getFlowTrend(state, region),
  getFlowHeatmap: async ({ region }) => queryData.getHotScenic(state, region),
  getFlowProfile: async () => state.flowProfile,
  getFlowPortrait: async () => state.flowPortrait,
  getFlowHotel: async ({ region }) => queryData.getHotels(state, region),
  getFlowRoute: async ({ region }) => queryData.getRoutes(state, region),
  getIndustrySummary: async () => state.industrySummary,
  getIndustryMap: async ({ region, type }) => queryData.getIndustryMap(state, region, type),
  getIndustryStatus: async ({ region, type }) => queryData.getIndustryStatus(state, region, type),
  getIndustryService: async ({ region }) => queryData.getIndustryService(state, region),
  getIndustryCompare: async ({ region }) => queryData.getIndustryCompare(state, region),
  getOpinionSummary: async ({ region }) => queryData.getOpinionSummary(state, region),
  getOpinionTrend: async () => state.opinionTrend,
  getOpinionCategory: async ({ issue }) => queryData.getOpinionCategory(state, issue),
  getOpinionWordcloud: async () => state.opinionWordcloud,
  getOpinionComments: async ({ region, sentiment, issue }) => queryData.getOpinionComments(state, region, sentiment, issue),
  getOpinionIssueRegions: async ({ issue }) => queryData.getOpinionIssueRegions(state, issue),
  getOpinionReport: async () => state.opinionReport,
  getOpinionRectification: async ({ region, status }) => queryData.getOpinionRectification(state, region, status),
  getWarningList: async (params) => queryData.getWarnings(state, params),
  getWarningSummary: async (params) => queryData.summarizeWarnings(queryData.getWarnings(state, params)),
  getWarningDetail: async (id) => queryData.getWarningDetail(state, id),
  handleWarning: async (id, payload) => {
    const warning = applyWarningStatus(id, payload.status, payload.note, payload.operator)
    return warning ? { success: true, warning } : null
  },
  getWarningReplay: async (id) => state.warningReplay[id] || {
    before: [],
    after: [],
    conclusion: '当前预警仍在处理中，暂无完整复盘结果。'
  },
  getWarningLogs: async (id) => state.warningHandleLogs[id] || [],
  getConfigThresholds: async () => state.configThresholds,
  updateConfigThresholds: async (items) => {
    state.configThresholds = state.configThresholds.map((item) => {
      const next = items.find((entry) => entry.key === item.key)
      return next ? { ...item, value: next.value } : item
    })
    queryData.recalculateWarnings(state)
    refreshOverview()
    return state.configThresholds
  },
  getConfigDictionary: async () => state.configDictionary,
  updateConfigDictionary: async (payload) => {
    if (Array.isArray(payload.regions) && payload.regions.length) {
      state.regions = payload.regions
      state.configDictionary.regions = payload.regions
    }
    if (Array.isArray(payload.resourceTypes) && payload.resourceTypes.length) {
      state.configDictionary.resourceTypes = payload.resourceTypes
    }
    if (Array.isArray(payload.issueTags) && payload.issueTags.length) {
      state.configDictionary.issueTags = payload.issueTags
    }

    state.configDictionary = {
      ...state.configDictionary,
      ...payload
    }
    return state.configDictionary
  },
  refreshMockData: async () => refreshRuntimeData()
}
