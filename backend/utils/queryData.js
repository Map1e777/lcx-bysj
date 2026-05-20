const withRegionFilter = (items, region, field = 'region') => {
  if (!region || region === 'all') return items
  return items.filter((item) => item[field] === region)
}

const parsePercent = (value) => Number(String(value).replace('%', '')) || 0

const summarizeWarnings = (warnings) => ({
  total: warnings.length,
  high: warnings.filter((item) => item.level === 'high').length,
  medium: warnings.filter((item) => item.level === 'medium').length,
  low: warnings.filter((item) => item.level === 'low').length
})

const getRegionMap = (state, region) => withRegionFilter(state.dashboardMap, region, 'name')

const getDashboardRealtime = (state, region) => {
  if (!region || region === 'all') return state.dashboardRealtimeTrend.all
  return state.dashboardRealtimeTrend[region] || state.dashboardRealtimeTrend.all
}

const getDashboardRanks = (state, region) => {
  const hotScenic = withRegionFilter(state.dashboardRanks.hotScenic, region)
  const complaintSpots = withRegionFilter(state.dashboardRanks.complaintSpots, region)

  return {
    hotScenic: hotScenic.length ? hotScenic : state.dashboardRanks.hotScenic,
    growthRegions: state.dashboardRanks.growthRegions,
    complaintSpots: complaintSpots.length ? complaintSpots : state.dashboardRanks.complaintSpots
  }
}

const getFlowTrend = (state, region) => {
  if (!region || region === 'all') return state.flowTrend.all
  return state.flowTrend[region] || state.flowTrend.all
}

const getWarnings = (state, { region, level, type, status }) => {
  let result = withRegionFilter(state.warningList, region)
  if (level && level !== 'all') {
    result = result.filter((item) => item.level === level)
  }
  if (type && type !== 'all') {
    result = result.filter((item) => item.type === type)
  }
  if (status && status !== 'all') {
    result = result.filter((item) => item.status === status)
  }
  return result
}

const getHotScenic = (state, region) => withRegionFilter(state.flowHeatmap, region).sort((a, b) => b.heat - a.heat)
const getHotels = (state, region) => withRegionFilter(state.flowHotel, region, 'county')
const getRoutes = (state, region) => withRegionFilter(state.flowRoute, region)

const getIndustryMap = (state, region, type) => {
  let result = withRegionFilter(state.industryResources, region)
  if (type && type !== 'all') {
    result = result.filter((item) => item.category === type)
  }
  return result
}

const getIndustryStatus = (state, region, type) => {
  let result = withRegionFilter(state.industryStatus, region)
  if (type && type !== 'all') {
    result = result.filter((item) => item.category === type)
  }
  return result
}

const getIndustryService = (state, region) => {
  if (!region || region === 'all') return state.industryService.all
  return state.industryService[region] || state.industryService.all
}

const getIndustryCompare = (state, region) => {
  const result = withRegionFilter(state.industryCompare, region)
  return result.length ? result : state.industryCompare
}

const getOpinionComments = (state, region, sentiment, issue) => {
  let result = withRegionFilter(state.opinionComments, region)
  if (sentiment && sentiment !== 'all') {
    result = result.filter((item) => item.sentiment === sentiment)
  }
  if (issue && issue !== 'all') {
    result = result.filter((item) => item.issue === issue)
  }
  return result
}

const getOpinionSummary = (state, region) => {
  const comments = getOpinionComments(state, region, 'all', 'all')
  const total = comments.length
  const positiveCount = comments.filter((item) => item.sentiment === 'positive').length
  const neutralCount = comments.filter((item) => item.sentiment === 'neutral').length
  const negativeCount = comments.filter((item) => item.sentiment === 'negative').length
  const rectification = getOpinionRectification(state, region, 'all')
  const completed = rectification.filter((item) => item.status === '已完成').length

  if (!total) {
    return { total: 0, positive: 0, neutral: 0, negative: 0, complaints: 0, sensitiveHits: 0, rectificationRate: 0 }
  }

  const baseComplaints = Math.round((negativeCount / total) * state.opinionSummary.complaints)
  const baseSensitiveHits = Math.round((negativeCount / total) * state.opinionSummary.sensitiveHits)
  const rectificationRate = rectification.length ? Math.round((completed / rectification.length) * 100) : 0

  return {
    total: Math.round((total / state.opinionComments.length) * state.opinionSummary.total),
    positive: Math.round((positiveCount / total) * 100),
    neutral: Math.round((neutralCount / total) * 100),
    negative: Math.round((negativeCount / total) * 100),
    complaints: baseComplaints,
    sensitiveHits: baseSensitiveHits,
    rectificationRate
  }
}

const getOpinionCategory = (state, issue) => {
  if (!issue || issue === 'all') return state.opinionCategory
  return state.opinionCategory.filter((item) => item.name === issue)
}

const getOpinionIssueRegions = (state, issue) => {
  if (issue && issue !== 'all') {
    return state.opinionIssueRegions[issue] || []
  }

  const aggregated = {}
  state.opinionCategory.forEach((item) => {
    const regions = state.opinionIssueRegions[item.name] || []
    regions.forEach(({ region, value }) => {
      aggregated[region] = (aggregated[region] || 0) + value
    })
  })

  return Object.entries(aggregated)
    .map(([region, value]) => ({ region, value }))
    .sort((a, b) => b.value - a.value)
}

const getOpinionRectification = (state, region, status) => {
  let result = withRegionFilter(state.opinionRectification, region)
  if (status && status !== 'all') {
    result = result.filter((item) => item.status === status)
  }
  return result
}

const getWarningDetail = (state, id) => {
  const warning = state.warningList.find((item) => item.id === id) || null
  if (!warning) return null

  return {
    ...warning,
    logs: state.warningHandleLogs[id] || [],
    replay: state.warningReplay[id] || {
      before: [],
      after: [],
      conclusion: '当前预警仍在处理中，暂无复盘结果。'
    }
  }
}

const recalculateWarnings = (state) => {
  const thresholds = Object.fromEntries(state.configThresholds.map((item) => [item.key, item.value]))

  state.warningList = state.warningList.map((warning) => {
    let reserveCandidate = 0
    let complaintCandidate = 0
    let flowCandidate = 0
    let nextLevel = warning.level

    if (warning.type === '客流预警') {
      const scenic = state.flowHeatmap.find((item) => warning.target.includes(item.name))
      flowCandidate = scenic?.heat || 0
      nextLevel = flowCandidate >= thresholds.flow_peak ? 'high' : flowCandidate >= thresholds.flow_peak - 10 ? 'medium' : 'low'
    } else if (warning.type === '预约预警' || warning.type === '住宿预警') {
      const resource = state.industryResources.find((item) => warning.target.includes(item.name) || item.name.includes(warning.target))
      reserveCandidate = parsePercent(resource?.reserveRate || '0%')
      nextLevel = reserveCandidate >= thresholds.booking_saturation ? 'high' : reserveCandidate >= thresholds.booking_saturation - 10 ? 'medium' : 'low'
    } else if (warning.type === '舆情预警') {
      const issue = state.opinionIssueRegions['排队拥堵'] || []
      complaintCandidate = issue[0]?.value || 0
      nextLevel = complaintCandidate >= thresholds.service_complaints ? 'high' : complaintCandidate >= thresholds.service_complaints - 8 ? 'medium' : 'low'
    } else if (warning.type === '服务预警') {
      const resource = state.industryResources.find((item) => warning.target.includes(item.name) || item.name.includes(warning.target))
      reserveCandidate = parsePercent(resource?.reserveRate || '0%')
      nextLevel = reserveCandidate >= thresholds.booking_saturation ? 'high' : reserveCandidate >= thresholds.booking_saturation - 5 ? 'medium' : 'low'
    }

    return {
      ...warning,
      level: nextLevel
    }
  })
}

module.exports = {
  summarizeWarnings,
  getRegionMap,
  getDashboardRealtime,
  getDashboardRanks,
  getFlowTrend,
  getWarnings,
  getHotScenic,
  getHotels,
  getRoutes,
  getIndustryMap,
  getIndustryStatus,
  getIndustryService,
  getIndustryCompare,
  getOpinionSummary,
  getOpinionCategory,
  getOpinionComments,
  getOpinionIssueRegions,
  getOpinionRectification,
  getWarningDetail,
  recalculateWarnings
}
