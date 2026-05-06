const express = require('express')
const { success } = require('../utils/respond')
const dataService = require('../services/dataService')

const router = express.Router()

const asyncHandler = (handler) => async (req, res, next) => {
  try {
    const result = await handler(req, res)
    if (!res.headersSent) {
      res.json(success(result))
    }
  } catch (error) {
    next(error)
  }
}

router.get('/meta/regions', asyncHandler(() => dataService.getRegions()))
router.get('/meta/ranges', asyncHandler(() => dataService.getRanges()))

router.get('/dashboard/overview', asyncHandler((req) => dataService.getDashboardOverview(req.query)))
router.get('/dashboard/map', asyncHandler((req) => dataService.getDashboardMap(req.query)))
router.get('/dashboard/realtime', asyncHandler((req) => dataService.getDashboardRealtime(req.query)))
router.get('/dashboard/ranks', asyncHandler((req) => dataService.getDashboardRanks(req.query)))
router.get('/dashboard/warnings', asyncHandler((req) => dataService.getDashboardWarnings(req.query)))
router.get('/dashboard/kpi', asyncHandler((req) => dataService.getDashboardKpi(req.query)))

router.get('/flow/summary', asyncHandler((req) => dataService.getFlowSummary(req.query)))
router.get('/flow/trend', asyncHandler((req) => dataService.getFlowTrend(req.query)))
router.get('/flow/heatmap', asyncHandler((req) => dataService.getFlowHeatmap(req.query)))
router.get('/flow/profile', asyncHandler((req) => dataService.getFlowProfile(req.query)))
router.get('/flow/portrait', asyncHandler((req) => dataService.getFlowPortrait(req.query)))
router.get('/flow/hotel', asyncHandler((req) => dataService.getFlowHotel(req.query)))
router.get('/flow/route', asyncHandler((req) => dataService.getFlowRoute(req.query)))

router.get('/industry/summary', asyncHandler((req) => dataService.getIndustrySummary(req.query)))
router.get('/industry/map', asyncHandler((req) => dataService.getIndustryMap(req.query)))
router.get('/industry/status', asyncHandler((req) => dataService.getIndustryStatus(req.query)))
router.get('/industry/service', asyncHandler((req) => dataService.getIndustryService(req.query)))
router.get('/industry/compare', asyncHandler((req) => dataService.getIndustryCompare(req.query)))

router.get('/opinion/summary', asyncHandler((req) => dataService.getOpinionSummary(req.query)))
router.get('/opinion/trend', asyncHandler((req) => dataService.getOpinionTrend(req.query)))
router.get('/opinion/category', asyncHandler((req) => dataService.getOpinionCategory(req.query)))
router.get('/opinion/wordcloud', asyncHandler((req) => dataService.getOpinionWordcloud(req.query)))
router.get('/opinion/comments', asyncHandler((req) => dataService.getOpinionComments(req.query)))
router.get('/opinion/issue-regions', asyncHandler((req) => dataService.getOpinionIssueRegions(req.query)))
router.get('/opinion/report', asyncHandler((req) => dataService.getOpinionReport(req.query)))
router.get('/opinion/rectification', asyncHandler((req) => dataService.getOpinionRectification(req.query)))

router.get('/warning/list', asyncHandler((req) => dataService.getWarningList(req.query)))
router.get('/warning/summary', asyncHandler((req) => dataService.getWarningSummary(req.query)))
router.get('/warning/detail/:id', asyncHandler((req) => dataService.getWarningDetail(req.params.id)))
router.post('/warning/handle/:id', asyncHandler((req) => dataService.handleWarning(req.params.id, req.body)))
router.get('/warning/replay/:id', asyncHandler((req) => dataService.getWarningReplay(req.params.id)))
router.get('/warning/logs/:id', asyncHandler((req) => dataService.getWarningLogs(req.params.id)))

router.get('/config/thresholds', asyncHandler(() => dataService.getConfigThresholds()))
router.put('/config/thresholds', asyncHandler((req) => dataService.updateConfigThresholds(req.body.items || [])))
router.put('/config/ranges', asyncHandler((req) => dataService.updateRanges(req.body.items || [])))
router.get('/config/dictionary', asyncHandler(() => dataService.getConfigDictionary()))
router.put('/config/dictionary', asyncHandler((req) => dataService.updateConfigDictionary(req.body)))
router.post('/config/refresh', asyncHandler(() => dataService.refreshMockData()))

module.exports = router
