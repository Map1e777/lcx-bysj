const { query } = require('../db/pool')
const data = require('../data/mockData')

const ranges = data.ranges

const buildFilters = ({ region, level, type, sentiment, status }, alias = '') => {
  const prefix = alias ? `${alias}.` : ''
  const where = []
  const params = []

  if (region && region !== 'all') {
    where.push(`${prefix}region_name = ?`)
    params.push(region)
  }
  if (level && level !== 'all') {
    where.push(`${prefix}level = ?`)
    params.push(level)
  }
  if (type && type !== 'all') {
    where.push(`${prefix}type = ?`)
    params.push(type)
  }
  if (sentiment && sentiment !== 'all') {
    where.push(`${prefix}sentiment = ?`)
    params.push(sentiment)
  }
  if (status && status !== 'all') {
    where.push(`${prefix}status = ?`)
    params.push(status)
  }

  return { where, params }
}

const getRegions = async () => {
  const rows = await query('SELECT name FROM regions ORDER BY sort_order ASC, id ASC')
  return rows.map((item) => item.name)
}

const getRanges = async () => ranges

const getDashboardOverview = async () => query(`
  SELECT label, value, trend, tip, type
  FROM dashboard_overview
  ORDER BY sort_order ASC
`)

const getDashboardMap = async ({ region }) => {
  const { where, params } = buildFilters({ region })
  return query(`
    SELECT region_name AS name, heat, resources, tourists, warnings
    FROM dashboard_map
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY heat DESC
  `, params)
}

const getDashboardRealtime = async ({ region }) => {
  const targetRegion = region && region !== 'all' ? region : 'all'
  const flowRows = await getFlowTrend({ region: targetRegion })
  return flowRows.map((item, index) => ({
    time: item.time,
    flow: item.value,
    booking: Math.min(99, 58 + index * 5 + (targetRegion === '武隆区' ? 8 : 0)),
    opinion: Math.max(1, Math.round(item.value / 8))
  }))
}

const getDashboardRanks = async ({ region }) => {
  const scenic = await getFlowHeatmap({ region })
  const complaints = await getOpinionComments({ region, sentiment: 'negative' })

  const complaintSpots = complaints.reduce((acc, item) => {
    const existing = acc.find((entry) => entry.name === item.scenic)
    if (existing) {
      existing.value += 1
    } else {
      acc.push({ name: item.scenic, value: 1, region: item.region })
    }
    return acc
  }, []).sort((a, b) => b.value - a.value)

  return {
    hotScenic: scenic.slice(0, 5),
    growthRegions: (await getDashboardMap({ region: 'all' })).slice(0, 5).map((item, index) => ({
      name: item.name,
      value: `+${18 - index * 2}%`
    })),
    complaintSpots: complaintSpots.slice(0, 5)
  }
}

const getWarningList = async ({ region, level, type, status }) => {
  const { where, params } = buildFilters({ region, level, type, status })
  return query(`
    SELECT id, title, region_name AS region, level, type, time, status, source, target, suggestion, impact
    FROM warnings
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY FIELD(level, 'high', 'medium', 'low'), time ASC
  `, params)
}

const getWarningSummary = async (params) => {
  const list = await getWarningList(params)
  return {
    total: list.length,
    high: list.filter((item) => item.level === 'high').length,
    medium: list.filter((item) => item.level === 'medium').length,
    low: list.filter((item) => item.level === 'low').length
  }
}

const getWarningDetail = async (id) => {
  const rows = await query(`
    SELECT id, title, region_name AS region, level, type, time, status, source, target, suggestion, impact
    FROM warnings
    WHERE id = ?
    LIMIT 1
  `, [id])

  const warning = rows[0] || null
  if (!warning) return null

  const [logs, replayBefore, replayAfter, replaySummary] = await Promise.all([
    query(`
      SELECT time, action, operator, note
      FROM warning_handle_logs
      WHERE warning_id = ?
      ORDER BY id ASC
    `, [id]),
    query(`
      SELECT metric_label AS label, metric_value AS value
      FROM warning_replay_metrics
      WHERE warning_id = ? AND phase = 'before'
      ORDER BY id ASC
    `, [id]),
    query(`
      SELECT metric_label AS label, metric_value AS value
      FROM warning_replay_metrics
      WHERE warning_id = ? AND phase = 'after'
      ORDER BY id ASC
    `, [id]),
    query(`
      SELECT conclusion
      FROM warning_replay_summary
      WHERE warning_id = ?
      LIMIT 1
    `, [id])
  ])

  return {
    ...warning,
    logs,
    replay: {
      before: replayBefore,
      after: replayAfter,
      conclusion: replaySummary[0]?.conclusion || '当前暂无复盘结果。'
    }
  }
}

const getDashboardKpi = async (params) => {
  const [warnings, hotspots] = await Promise.all([
    getWarningSummary(params),
    getDashboardMap(params)
  ])
  return {
    warnings,
    hotspots: hotspots.map((item) => ({ name: item.name, value: item.heat }))
  }
}

const getFlowSummary = async () => query('SELECT label, value, trend, tip, type FROM flow_summary ORDER BY sort_order ASC')

const getFlowTrend = async ({ region }) => {
  const targetRegion = region && region !== 'all' ? region : 'all'
  return query(`
    SELECT time_slot AS time, value
    FROM flow_trend
    WHERE region_name = ?
    ORDER BY sort_order ASC
  `, [targetRegion])
}

const getFlowHeatmap = async ({ region }) => {
  const { where, params } = buildFilters({ region })
  return query(`
    SELECT scenic_name AS name, heat, region_name AS region
    FROM flow_heatmap
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY heat DESC
  `, params)
}

const getFlowProfile = async () => query('SELECT source_name AS name, value FROM flow_profile ORDER BY value DESC')

const getFlowPortrait = async () => {
  const [age, preference, stay] = await Promise.all([
    query('SELECT name, value FROM flow_portrait_age ORDER BY sort_order ASC'),
    query('SELECT name, value FROM flow_portrait_preference ORDER BY sort_order ASC'),
    query('SELECT name, value FROM flow_portrait_stay ORDER BY sort_order ASC')
  ])
  return { age, preference, stay }
}

const getFlowHotel = async ({ region }) => {
  const { where, params } = buildFilters({ region })
  return query(`
    SELECT area_name AS region, county_name AS county, occupancy, capacity
    FROM flow_hotel
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY occupancy DESC
  `, params)
}

const getFlowRoute = async ({ region }) => {
  const { where, params } = buildFilters({ region })
  return query(`
    SELECT route_name AS name, region_name AS region, path, score
    FROM flow_route
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY sort_order ASC
  `, params)
}

const getIndustrySummary = async () => query('SELECT name, value FROM industry_summary ORDER BY sort_order ASC')

const getIndustryMap = async ({ region }) => {
  const { where, params } = buildFilters({ region })
  return query(`
    SELECT region_name AS region, resources, open_rate AS openRate, service_rate AS serviceRate
    FROM industry_map
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY resources DESC
  `, params)
}

const getIndustryStatus = async ({ region, type }) => {
  const { where, params } = buildFilters({ region, type: null })
  let sql = `
    SELECT name, region_name AS region, category, status, reserve_rate AS reserveRate
    FROM industry_status
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
  `

  if (type && type !== 'all') {
    sql += `${where.length ? ' AND' : ' WHERE'} category = ?`
    params.push(type)
  }

  sql += ' ORDER BY id ASC'
  return query(sql, params)
}

const getIndustryService = async () => query('SELECT name, score FROM industry_service ORDER BY sort_order ASC')

const getIndustryCompare = async ({ region }) => {
  const rows = await getIndustryMap({ region: 'all' })
  const result = rows.map((item) => ({
    region: item.region,
    resourceDensity: item.resources,
    serviceCoverage: item.serviceRate,
    balanceScore: Math.round((item.openRate + item.serviceRate) / 2)
  }))
  return region && region !== 'all' ? result.filter((item) => item.region === region) : result
}

const getOpinionSummary = async () => {
  const rows = await query('SELECT total, positive, neutral, negative, complaints FROM opinion_summary LIMIT 1')
  return rows[0] || { total: 0, positive: 0, neutral: 0, negative: 0, complaints: 0 }
}

const getOpinionTrend = async () => query('SELECT time_label AS time, positive, negative FROM opinion_trend ORDER BY sort_order ASC')
const getOpinionCategory = async () => query('SELECT name, value FROM opinion_category ORDER BY value DESC')
const getOpinionWordcloud = async () => query('SELECT name, value FROM opinion_wordcloud ORDER BY value DESC')

const getOpinionIssueRegions = async ({ issue }) => {
  const comments = await getOpinionComments({ region: 'all', sentiment: 'all', issue })
  const grouped = comments.reduce((acc, item) => {
    const current = acc[item.region] || 0
    acc[item.region] = current + 1
    return acc
  }, {})

  return Object.entries(grouped)
    .map(([entryRegion, value]) => ({ region: entryRegion, value }))
    .sort((a, b) => b.value - a.value)
}

const getOpinionComments = async ({ region, sentiment, issue }) => {
  const { where, params } = buildFilters({ region, sentiment })
  let sql = `
    SELECT id, region_name AS region, scenic, score, sentiment, time, content
    FROM opinion_comments
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
  `

  if (issue && issue !== 'all') {
    sql += `${where.length ? ' AND' : ' WHERE'} content LIKE ?`
    params.push(`%${issue}%`)
  }

  sql += ' ORDER BY time DESC'
  return query(sql, params)
}

const getOpinionReport = async () => {
  const rows = await query('SELECT highlight FROM opinion_report ORDER BY sort_order ASC')
  return { highlights: rows.map((item) => item.highlight) }
}

const getOpinionRectification = async ({ region, status }) => {
  const { where, params } = buildFilters({ region, status })
  return query(`
    SELECT target, region_name AS region, issue, status, owner, due_date AS dueDate
    FROM opinion_rectification
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY id ASC
  `, params)
}

const handleWarning = async (id, payload) => {
  const nextStatus = payload.status || '处理中'
  await query('UPDATE warnings SET status = ? WHERE id = ?', [nextStatus, id])
  await query(`
    INSERT INTO warning_handle_logs (warning_id, time, action, operator, note)
    VALUES (?, ?, ?, ?, ?)
  `, [
    id,
    '2026-05-01 10:00',
    nextStatus === '已完成' ? '办结复盘' : '状态调整',
    payload.operator || '驾驶舱值班员',
    payload.note || '已通过驾驶舱更新处置状态。'
  ])

  const detail = await getWarningDetail(id)
  return { success: Boolean(detail), warning: detail }
}

const getWarningReplay = async (id) => {
  const detail = await getWarningDetail(id)
  return detail?.replay || { before: [], after: [], conclusion: '当前暂无复盘结果。' }
}

const getWarningLogs = async (id) => {
  const rows = await query(`
    SELECT time, action, operator, note
    FROM warning_handle_logs
    WHERE warning_id = ?
    ORDER BY id ASC
  `, [id])
  return rows
}

const getConfigThresholds = async () => query(`
  SELECT threshold_key AS \`key\`, label, value, unit, description
  FROM config_thresholds
  ORDER BY sort_order ASC
`)

const updateConfigThresholds = async (items) => {
  await Promise.all(items.map((item) => query(`
    UPDATE config_thresholds
    SET value = ?
    WHERE threshold_key = ?
  `, [item.value, item.key])))
  return getConfigThresholds()
}

const updateRanges = async () => getRanges()

const getConfigDictionary = async () => {
  const rows = await query(`
    SELECT dict_type AS dictType, dict_value AS dictValue
    FROM config_dictionary
    ORDER BY sort_order ASC, id ASC
  `)

  return rows.reduce((acc, row) => {
    if (!acc[row.dictType]) acc[row.dictType] = []
    acc[row.dictType].push(row.dictValue)
    return acc
  }, {})
}

const updateConfigDictionary = async (payload) => {
  const mapping = { regions: 'regions', resourceTypes: 'resourceTypes', issueTags: 'issueTags' }
  await Promise.all(Object.entries(mapping).map(async ([key, dictType]) => {
    if (!Array.isArray(payload[key])) return
    await query('DELETE FROM config_dictionary WHERE dict_type = ?', [dictType])
    await Promise.all(payload[key].map((value, index) => query(`
      INSERT INTO config_dictionary (dict_type, dict_value, sort_order)
      VALUES (?, ?, ?)
    `, [dictType, value, index + 1])))
  }))

  if (Array.isArray(payload.regions) && payload.regions.length) {
    await query('DELETE FROM regions')
    await Promise.all(payload.regions.map((value, index) => query(`
      INSERT INTO regions (name, sort_order)
      VALUES (?, ?)
    `, [value, index + 1])))
  }

  return getConfigDictionary()
}

const refreshMockData = async () => ({
  refreshedAt: '2026-05-01 09:40',
  message: 'MySQL 演示数据无需重建，已返回最近一次刷新快照。'
})

module.exports = {
  getRegions,
  getRanges,
  getDashboardOverview,
  getDashboardMap,
  getDashboardRealtime,
  getDashboardRanks,
  getDashboardKpi,
  getDashboardWarnings: async (params) => (await getWarningList(params)).slice(0, 6),
  getFlowSummary,
  getFlowTrend,
  getFlowHeatmap,
  getFlowProfile,
  getFlowPortrait,
  getFlowHotel,
  getFlowRoute,
  getIndustrySummary,
  getIndustryMap,
  getIndustryStatus,
  getIndustryService,
  getIndustryCompare,
  getOpinionSummary,
  getOpinionTrend,
  getOpinionCategory,
  getOpinionWordcloud,
  getOpinionComments,
  getOpinionIssueRegions,
  getOpinionReport,
  getOpinionRectification,
  getWarningList,
  getWarningSummary,
  getWarningDetail,
  handleWarning,
  getWarningReplay,
  getWarningLogs,
  getConfigThresholds,
  updateConfigThresholds,
  updateRanges,
  getConfigDictionary,
  updateConfigDictionary,
  refreshMockData
}
