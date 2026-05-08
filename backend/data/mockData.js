const regions = ['渝中区', '南岸区', '沙坪坝区', '九龙坡区', '江北区', '武隆区']

const ranges = [
  { label: '今日', value: 'today' },
  { label: '近7日', value: 'week' },
  { label: '近30日', value: 'month' },
  { label: '节假日', value: 'holiday' }
]

const dashboardOverview = [
  { label: '游客总量', value: '128.6万', trend: '+12.8%', tip: '较上周同期明显增长', type: 'success' },
  { label: '景区接待量', value: '46.2万', trend: '+9.4%', tip: '洪崖洞、磁器口热度较高', type: 'success' },
  { label: '住宿入住率', value: '81%', trend: '+6.1%', tip: '解放碑、南滨路承载趋紧', type: 'warning' },
  { label: '投诉量', value: '214', trend: '+15', tip: '价格与排队问题较集中', type: 'danger' },
  { label: '好评率', value: '76%', trend: '+2.1%', tip: '夜景与夜游项目口碑稳定', type: 'success' },
  { label: '预警数', value: '6', trend: '2项高预警', tip: '客流和舆情风险需优先关注', type: 'warning' }
]

const dashboardMap = [
  { name: '渝中区', heat: 98, resources: 86, tourists: 28.4, warnings: 3, lng: 106.569, lat: 29.553 },
  { name: '南岸区', heat: 84, resources: 73, tourists: 18.1, warnings: 1, lng: 106.644, lat: 29.502 },
  { name: '沙坪坝区', heat: 79, resources: 69, tourists: 15.2, warnings: 2, lng: 106.368, lat: 29.541 },
  { name: '九龙坡区', heat: 72, resources: 65, tourists: 12.7, warnings: 0, lng: 106.511, lat: 29.502 },
  { name: '江北区', heat: 91, resources: 71, tourists: 22.5, warnings: 1, lng: 106.574, lat: 29.606 },
  { name: '武隆区', heat: 88, resources: 58, tourists: 17.6, warnings: 1, lng: 107.760, lat: 29.325 }
]

const dashboardRealtimeTrend = {
  all: [
    { time: '08:00', flow: 18, booking: 62, opinion: 4 },
    { time: '10:00', flow: 36, booking: 68, opinion: 5 },
    { time: '12:00', flow: 54, booking: 75, opinion: 8 },
    { time: '14:00', flow: 71, booking: 82, opinion: 11 },
    { time: '16:00', flow: 88, booking: 89, opinion: 13 },
    { time: '18:00', flow: 95, booking: 93, opinion: 12 },
    { time: '20:00', flow: 83, booking: 87, opinion: 9 },
    { time: '22:00', flow: 58, booking: 79, opinion: 6 }
  ],
  '渝中区': [
    { time: '08:00', flow: 6, booking: 70, opinion: 5 },
    { time: '10:00', flow: 12, booking: 74, opinion: 6 },
    { time: '12:00', flow: 18, booking: 81, opinion: 9 },
    { time: '14:00', flow: 23, booking: 88, opinion: 13 },
    { time: '16:00', flow: 28, booking: 94, opinion: 14 },
    { time: '18:00', flow: 31, booking: 96, opinion: 13 },
    { time: '20:00', flow: 26, booking: 91, opinion: 10 },
    { time: '22:00', flow: 17, booking: 84, opinion: 7 }
  ],
  '南岸区': [
    { time: '08:00', flow: 3, booking: 54, opinion: 2 },
    { time: '10:00', flow: 7, booking: 58, opinion: 3 },
    { time: '12:00', flow: 11, booking: 66, opinion: 4 },
    { time: '14:00', flow: 16, booking: 75, opinion: 5 },
    { time: '16:00', flow: 21, booking: 82, opinion: 7 },
    { time: '18:00', flow: 24, booking: 86, opinion: 6 },
    { time: '20:00', flow: 22, booking: 80, opinion: 5 },
    { time: '22:00', flow: 13, booking: 72, opinion: 3 }
  ],
  '沙坪坝区': [
    { time: '08:00', flow: 2, booking: 49, opinion: 2 },
    { time: '10:00', flow: 5, booking: 53, opinion: 3 },
    { time: '12:00', flow: 8, booking: 58, opinion: 5 },
    { time: '14:00', flow: 12, booking: 63, opinion: 8 },
    { time: '16:00', flow: 15, booking: 71, opinion: 11 },
    { time: '18:00', flow: 16, booking: 73, opinion: 12 },
    { time: '20:00', flow: 14, booking: 68, opinion: 9 },
    { time: '22:00', flow: 10, booking: 60, opinion: 5 }
  ],
  '九龙坡区': [
    { time: '08:00', flow: 2, booking: 44, opinion: 1 },
    { time: '10:00', flow: 4, booking: 47, opinion: 2 },
    { time: '12:00', flow: 6, booking: 53, opinion: 3 },
    { time: '14:00', flow: 9, booking: 59, opinion: 4 },
    { time: '16:00', flow: 12, booking: 66, opinion: 5 },
    { time: '18:00', flow: 14, booking: 70, opinion: 5 },
    { time: '20:00', flow: 11, booking: 64, opinion: 4 },
    { time: '22:00', flow: 8, booking: 57, opinion: 2 }
  ],
  '江北区': [
    { time: '08:00', flow: 3, booking: 57, opinion: 1 },
    { time: '10:00', flow: 6, booking: 63, opinion: 2 },
    { time: '12:00', flow: 10, booking: 70, opinion: 3 },
    { time: '14:00', flow: 14, booking: 77, opinion: 4 },
    { time: '16:00', flow: 18, booking: 84, opinion: 5 },
    { time: '18:00', flow: 21, booking: 86, opinion: 4 },
    { time: '20:00', flow: 18, booking: 81, opinion: 3 },
    { time: '22:00', flow: 12, booking: 73, opinion: 2 }
  ],
  '武隆区': [
    { time: '08:00', flow: 2, booking: 46, opinion: 1 },
    { time: '10:00', flow: 4, booking: 51, opinion: 1 },
    { time: '12:00', flow: 7, booking: 60, opinion: 2 },
    { time: '14:00', flow: 11, booking: 74, opinion: 3 },
    { time: '16:00', flow: 14, booking: 91, opinion: 4 },
    { time: '18:00', flow: 15, booking: 95, opinion: 3 },
    { time: '20:00', flow: 12, booking: 86, opinion: 2 },
    { time: '22:00', flow: 8, booking: 71, opinion: 1 }
  ]
}

const dashboardRanks = {
  hotScenic: [
    { name: '洪崖洞', heat: 98, region: '渝中区' },
    { name: '磁器口', heat: 91, region: '沙坪坝区' },
    { name: '解放碑', heat: 88, region: '渝中区' },
    { name: '武隆天生三桥', heat: 84, region: '武隆区' },
    { name: '长江索道', heat: 79, region: '渝中区' }
  ],
  growthRegions: [
    { name: '渝中区', value: '+18%' },
    { name: '武隆区', value: '+15%' },
    { name: '江北区', value: '+13%' },
    { name: '南岸区', value: '+11%' },
    { name: '沙坪坝区', value: '+9%' }
  ],
  complaintSpots: [
    { name: '磁器口', value: 39, region: '沙坪坝区' },
    { name: '洪崖洞周边商户', value: 31, region: '渝中区' },
    { name: '解放碑商圈', value: 28, region: '渝中区' },
    { name: '南山一棵树停车区', value: 18, region: '南岸区' },
    { name: '武隆接驳点', value: 12, region: '武隆区' }
  ]
}

const warningList = [
  {
    id: 'W001',
    title: '洪崖洞客流逼近峰值阈值',
    region: '渝中区',
    level: 'high',
    type: '客流预警',
    time: '10:30',
    status: '处理中',
    source: '景区客流监测',
    target: '洪崖洞景区',
    suggestion: '建议分时导流，联动周边停车和步行路线进行客流削峰。',
    impact: '可能导致排队时长上升、游客体验下降。'
  },
  {
    id: 'W002',
    title: '南滨路商圈住宿承载趋紧',
    region: '南岸区',
    level: 'medium',
    type: '住宿预警',
    time: '11:10',
    status: '待处置',
    source: '住宿经营数据',
    target: '南滨路商圈',
    suggestion: '建议引导游客向弹子石和茶园片区分流，提升房态调度效率。',
    impact: '热门区域溢出风险上升。'
  },
  {
    id: 'W003',
    title: '磁器口排队投诉上升',
    region: '沙坪坝区',
    level: 'high',
    type: '舆情预警',
    time: '11:35',
    status: '处理中',
    source: '网络评论与投诉数据',
    target: '磁器口古镇',
    suggestion: '建议优化热门摊位导流，加强秩序维护与现场引导。',
    impact: '差评增速明显，易引发二次传播。'
  },
  {
    id: 'W004',
    title: '武隆景区预约接近饱和',
    region: '武隆区',
    level: 'medium',
    type: '预约预警',
    time: '12:05',
    status: '待处置',
    source: '预约系统监测',
    target: '武隆天生三桥',
    suggestion: '建议及时发布余量提示，并联动仙女山进行线路分流。',
    impact: '高峰时段接待压力增大。'
  },
  {
    id: 'W005',
    title: '两江夜游好评率回升',
    region: '江北区',
    level: 'low',
    type: '口碑回升',
    time: '12:20',
    status: '已完成',
    source: '评论情感分析',
    target: '两江夜游',
    suggestion: '保持现有服务节奏，继续跟踪夜间高峰口碑变化。',
    impact: '口碑修复效果明显。'
  },
  {
    id: 'W006',
    title: '解放碑商圈停车资源偏紧',
    region: '渝中区',
    level: 'medium',
    type: '服务预警',
    time: '13:10',
    status: '处理中',
    source: '公共服务监测',
    target: '解放碑商圈',
    suggestion: '建议强化停车引导屏和外围接驳提示。',
    impact: '周边道路拥堵风险增加。'
  }
]

const flowSummary = [
  { label: '实时在渝游客', value: '67.8万', trend: '+11.3%', tip: '核心商圈活跃度提升', type: 'success' },
  { label: '景区峰值客流', value: '9.6万', trend: '+7.9%', tip: '洪崖洞处于高峰时段', type: 'warning' },
  { label: '外地游客占比', value: '58%', trend: '+3.1%', tip: '川湘鄂游客增长明显', type: 'success' },
  { label: '平均入住率', value: '81%', trend: '高位运行', tip: '部分热门区域建议分流', type: 'warning' }
]

const flowTrend = {
  all: [
    { time: '08:00', value: 18, yoy: 15, mom: 16 },
    { time: '10:00', value: 36, yoy: 31, mom: 33 },
    { time: '12:00', value: 54, yoy: 46, mom: 49 },
    { time: '14:00', value: 71, yoy: 62, mom: 66 },
    { time: '16:00', value: 88, yoy: 74, mom: 79 },
    { time: '18:00', value: 95, yoy: 81, mom: 86 },
    { time: '20:00', value: 83, yoy: 72, mom: 77 },
    { time: '22:00', value: 58, yoy: 49, mom: 52 }
  ],
  '渝中区': [
    { time: '08:00', value: 6, yoy: 5, mom: 5 },
    { time: '10:00', value: 12, yoy: 10, mom: 11 },
    { time: '12:00', value: 18, yoy: 15, mom: 16 },
    { time: '14:00', value: 23, yoy: 20, mom: 21 },
    { time: '16:00', value: 28, yoy: 24, mom: 25 },
    { time: '18:00', value: 31, yoy: 27, mom: 28 },
    { time: '20:00', value: 26, yoy: 22, mom: 23 },
    { time: '22:00', value: 17, yoy: 14, mom: 15 }
  ],
  '南岸区': [
    { time: '08:00', value: 3, yoy: 2, mom: 2 },
    { time: '10:00', value: 7, yoy: 6, mom: 6 },
    { time: '12:00', value: 11, yoy: 9, mom: 10 },
    { time: '14:00', value: 16, yoy: 13, mom: 14 },
    { time: '16:00', value: 21, yoy: 18, mom: 19 },
    { time: '18:00', value: 24, yoy: 20, mom: 21 },
    { time: '20:00', value: 22, yoy: 18, mom: 19 },
    { time: '22:00', value: 13, yoy: 11, mom: 12 }
  ],
  '沙坪坝区': [
    { time: '08:00', value: 2, yoy: 2, mom: 2 },
    { time: '10:00', value: 5, yoy: 4, mom: 4 },
    { time: '12:00', value: 8, yoy: 7, mom: 7 },
    { time: '14:00', value: 12, yoy: 10, mom: 11 },
    { time: '16:00', value: 15, yoy: 13, mom: 14 },
    { time: '18:00', value: 16, yoy: 14, mom: 15 },
    { time: '20:00', value: 14, yoy: 12, mom: 13 },
    { time: '22:00', value: 10, yoy: 9, mom: 9 }
  ],
  '九龙坡区': [
    { time: '08:00', value: 2, yoy: 2, mom: 2 },
    { time: '10:00', value: 4, yoy: 3, mom: 4 },
    { time: '12:00', value: 6, yoy: 5, mom: 5 },
    { time: '14:00', value: 9, yoy: 7, mom: 8 },
    { time: '16:00', value: 12, yoy: 10, mom: 11 },
    { time: '18:00', value: 14, yoy: 12, mom: 12 },
    { time: '20:00', value: 11, yoy: 9, mom: 10 },
    { time: '22:00', value: 8, yoy: 7, mom: 7 }
  ],
  '江北区': [
    { time: '08:00', value: 3, yoy: 2, mom: 2 },
    { time: '10:00', value: 6, yoy: 5, mom: 5 },
    { time: '12:00', value: 10, yoy: 8, mom: 9 },
    { time: '14:00', value: 14, yoy: 12, mom: 13 },
    { time: '16:00', value: 18, yoy: 15, mom: 16 },
    { time: '18:00', value: 21, yoy: 18, mom: 19 },
    { time: '20:00', value: 18, yoy: 15, mom: 16 },
    { time: '22:00', value: 12, yoy: 10, mom: 11 }
  ],
  '武隆区': [
    { time: '08:00', value: 2, yoy: 1, mom: 1 },
    { time: '10:00', value: 4, yoy: 3, mom: 3 },
    { time: '12:00', value: 7, yoy: 6, mom: 6 },
    { time: '14:00', value: 11, yoy: 9, mom: 10 },
    { time: '16:00', value: 14, yoy: 12, mom: 13 },
    { time: '18:00', value: 15, yoy: 13, mom: 14 },
    { time: '20:00', value: 12, yoy: 10, mom: 11 },
    { time: '22:00', value: 8, yoy: 7, mom: 7 }
  ]
}

const flowHeatmap = [
  { name: '洪崖洞', heat: 98, crowdLevel: '红色拥挤', region: '渝中区', lng: 106.578, lat: 29.562 },
  { name: '磁器口', heat: 91, crowdLevel: '橙色预警', region: '沙坪坝区', lng: 106.447, lat: 29.579 },
  { name: '解放碑', heat: 88, crowdLevel: '橙色预警', region: '渝中区', lng: 106.576, lat: 29.556 },
  { name: '武隆天生三桥', heat: 84, crowdLevel: '橙色预警', region: '武隆区', lng: 107.794, lat: 29.347 },
  { name: '长江索道', heat: 79, crowdLevel: '黄色关注', region: '渝中区', lng: 106.586, lat: 29.557 },
  { name: '南山一棵树', heat: 74, crowdLevel: '黄色关注', region: '南岸区', lng: 106.618, lat: 29.521 }
]

const flowProfile = [
  { name: '四川', value: 28 },
  { name: '湖北', value: 16 },
  { name: '湖南', value: 14 },
  { name: '陕西', value: 11 },
  { name: '贵州', value: 9 },
  { name: '江苏', value: 7 }
]

const flowPortrait = {
  age: [
    { name: '18-24岁', value: 19 },
    { name: '25-34岁', value: 34 },
    { name: '35-44岁', value: 23 },
    { name: '45-59岁', value: 16 },
    { name: '60岁以上', value: 8 }
  ],
  preference: [
    { name: '山城夜景', value: 32 },
    { name: '美食打卡', value: 24 },
    { name: '红色文化', value: 15 },
    { name: '都市潮玩', value: 17 },
    { name: '自然度假', value: 12 }
  ],
  stay: [
    { name: '1天内', value: 28 },
    { name: '2-3天', value: 46 },
    { name: '4-5天', value: 18 },
    { name: '5天以上', value: 8 }
  ]
}

const flowHotel = [
  { region: '解放碑', county: '渝中区', occupancy: '92%', capacity: '12600' },
  { region: '南滨路', county: '南岸区', occupancy: '88%', capacity: '9300' },
  { region: '观音桥', county: '江北区', occupancy: '84%', capacity: '10100' },
  { region: '磁器口周边', county: '沙坪坝区', occupancy: '79%', capacity: '5400' },
  { region: '仙女山度假区', county: '武隆区', occupancy: '82%', capacity: '4600' }
]

const flowRoute = [
  { name: '山城夜景经典线', region: '渝中区', path: '解放碑 → 洪崖洞 → 千厮门大桥 → 南滨路', score: '热度 9.7', transfer: 12400 },
  { name: '巴渝文化体验线', region: '沙坪坝区', path: '磁器口 → 红岩景区 → 三峡博物馆', score: '热度 9.2', transfer: 9800 },
  { name: '自然度假休闲线', region: '武隆区', path: '武隆天生三桥 → 仙女山 → 芙蓉洞', score: '热度 8.9', transfer: 8600 },
  { name: '两江都市潮玩线', region: '江北区', path: '观音桥 → 北仓文创街区 → 两江夜游', score: '热度 8.5', transfer: 7300 }
]

const industrySummary = [
  { name: '景区', value: 122 },
  { name: '住宿', value: 356 },
  { name: '餐饮', value: 520 },
  { name: '博物馆', value: 48 },
  { name: '旅行社', value: 113 },
  { name: '公共服务', value: 267 }
]

const industryResources = [
  {
    id: 'R001',
    name: '洪崖洞景区',
    region: '渝中区',
    category: '景区',
    level: '4A',
    status: '高负载运行',
    reserveRate: '91%',
    serviceCapacity: '3.2万人/日',
    openRate: 95,
    serviceRate: 89,
    sentiment: '好评 78% / 差评 9%',
    relatedComments: ['夜景体验突出', '排队压力较大'],
    lng: 106.578, lat: 29.562,
    resources: 35
  },
  {
    id: 'R002',
    name: '解放碑商圈停车场',
    region: '渝中区',
    category: '公共服务',
    level: '市级',
    status: '趋于饱和',
    reserveRate: '86%',
    serviceCapacity: '2200车位',
    openRate: 97,
    serviceRate: 78,
    sentiment: '停车投诉偏高',
    relatedComments: ['停车紧张', '导向标识需加强'],
    lng: 106.576, lat: 29.556,
    resources: 18
  },
  {
    id: 'R003',
    name: '南滨路酒店群',
    region: '南岸区',
    category: '住宿',
    level: '高星集群',
    status: '承载偏紧',
    reserveRate: '88%',
    serviceCapacity: '9300间',
    openRate: 92,
    serviceRate: 84,
    sentiment: '夜景房需求旺盛',
    relatedComments: ['房态紧张', '价格波动较大'],
    lng: 106.601, lat: 29.537,
    resources: 28
  },
  {
    id: 'R004',
    name: '南山一棵树观景台',
    region: '南岸区',
    category: '景区',
    level: '4A',
    status: '开放正常',
    reserveRate: '69%',
    serviceCapacity: '1.4万人/日',
    openRate: 94,
    serviceRate: 81,
    sentiment: '夜景口碑稳定',
    relatedComments: ['停车指引需优化', '视野体验较好'],
    lng: 106.618, lat: 29.521,
    resources: 24
  },
  {
    id: 'R005',
    name: '磁器口古镇',
    region: '沙坪坝区',
    category: '景区',
    level: '4A',
    status: '高负载运行',
    reserveRate: '84%',
    serviceCapacity: '2.6万人/日',
    openRate: 89,
    serviceRate: 82,
    sentiment: '排队差评上升',
    relatedComments: ['排队拥堵', '热门摊位导流不足'],
    lng: 106.447, lat: 29.579,
    resources: 31
  },
  {
    id: 'R006',
    name: '三峡博物馆',
    region: '沙坪坝区',
    category: '博物馆',
    level: '国家一级',
    status: '开放正常',
    reserveRate: '58%',
    serviceCapacity: '9000人/日',
    openRate: 93,
    serviceRate: 88,
    sentiment: '讲解体验较好',
    relatedComments: ['亲子客群多', '导览清晰'],
    lng: 106.312, lat: 29.558,
    resources: 15
  },
  {
    id: 'R007',
    name: '观音桥商圈',
    region: '江北区',
    category: '餐饮',
    level: '核心商圈',
    status: '高位运行',
    reserveRate: '81%',
    serviceCapacity: '420家商户',
    openRate: 93,
    serviceRate: 87,
    sentiment: '夜间活跃度高',
    relatedComments: ['夜间消费旺盛', '停车压力一般'],
    lng: 106.574, lat: 29.588,
    resources: 33
  },
  {
    id: 'R008',
    name: '两江夜游码头',
    region: '江北区',
    category: '景区',
    level: '市级',
    status: '开放正常',
    reserveRate: '72%',
    serviceCapacity: '1.1万人/日',
    openRate: 96,
    serviceRate: 90,
    sentiment: '口碑回升明显',
    relatedComments: ['登船秩序改善', '讲解体验提升'],
    lng: 106.583, lat: 29.571,
    resources: 22
  },
  {
    id: 'R009',
    name: '武隆天生三桥',
    region: '武隆区',
    category: '景区',
    level: '5A',
    status: '预约趋满',
    reserveRate: '93%',
    serviceCapacity: '2.1万人/日',
    openRate: 96,
    serviceRate: 86,
    sentiment: '景观口碑较高',
    relatedComments: ['预约压力大', '接驳有待优化'],
    lng: 107.794, lat: 29.347,
    resources: 26
  },
  {
    id: 'R010',
    name: '武隆游客中心',
    region: '武隆区',
    category: '公共服务',
    level: '市级',
    status: '开放正常',
    reserveRate: '74%',
    serviceCapacity: '1.6万人/日',
    openRate: 98,
    serviceRate: 89,
    sentiment: '咨询服务稳定',
    relatedComments: ['接驳指引清晰', '高峰排队可接受'],
    lng: 107.756, lat: 29.330,
    resources: 17
  }
]

const industryMap = [
  { region: '渝中区', resources: 168, openRate: 95, serviceRate: 89 },
  { region: '南岸区', resources: 132, openRate: 92, serviceRate: 84 },
  { region: '江北区', resources: 141, openRate: 93, serviceRate: 87 },
  { region: '沙坪坝区', resources: 124, openRate: 89, serviceRate: 82 },
  { region: '九龙坡区', resources: 110, openRate: 88, serviceRate: 80 },
  { region: '武隆区', resources: 98, openRate: 96, serviceRate: 86 }
]

const industryStatus = industryResources.map((item) => ({
  id: item.id,
  name: item.name,
  region: item.region,
  category: item.category,
  level: item.level,
  status: item.status,
  reserveRate: item.reserveRate,
  serviceCapacity: item.serviceCapacity,
  sentiment: item.sentiment,
  relatedComments: item.relatedComments
}))

const industryService = {
  all: [
    { name: '停车保障', score: 78 },
    { name: '游客中心', score: 85 },
    { name: '旅游厕所', score: 82 },
    { name: '餐饮供给', score: 88 },
    { name: '应急引导', score: 74 }
  ],
  '渝中区': [
    { name: '停车保障', score: 72 },
    { name: '游客中心', score: 84 },
    { name: '旅游厕所', score: 80 },
    { name: '餐饮供给', score: 91 },
    { name: '应急引导', score: 76 }
  ],
  '南岸区': [
    { name: '停车保障', score: 75 },
    { name: '游客中心', score: 83 },
    { name: '旅游厕所', score: 81 },
    { name: '餐饮供给', score: 85 },
    { name: '应急引导', score: 73 }
  ],
  '沙坪坝区': [
    { name: '停车保障', score: 76 },
    { name: '游客中心', score: 81 },
    { name: '旅游厕所', score: 84 },
    { name: '餐饮供给', score: 79 },
    { name: '应急引导', score: 72 }
  ],
  '江北区': [
    { name: '停车保障', score: 79 },
    { name: '游客中心', score: 86 },
    { name: '旅游厕所', score: 82 },
    { name: '餐饮供给', score: 89 },
    { name: '应急引导', score: 77 }
  ],
  '武隆区': [
    { name: '停车保障', score: 81 },
    { name: '游客中心', score: 88 },
    { name: '旅游厕所', score: 83 },
    { name: '餐饮供给', score: 74 },
    { name: '应急引导', score: 79 }
  ]
}

const industryCompare = [
  { region: '渝中区', resourceDensity: 92, serviceCoverage: 89, balanceScore: 76 },
  { region: '南岸区', resourceDensity: 74, serviceCoverage: 84, balanceScore: 73 },
  { region: '沙坪坝区', resourceDensity: 68, serviceCoverage: 82, balanceScore: 70 },
  { region: '九龙坡区', resourceDensity: 64, serviceCoverage: 80, balanceScore: 69 },
  { region: '江北区', resourceDensity: 78, serviceCoverage: 87, balanceScore: 74 },
  { region: '武隆区', resourceDensity: 59, serviceCoverage: 86, balanceScore: 71 }
]

const opinionSummary = {
  total: 5628,
  positive: 76,
  neutral: 16,
  negative: 8,
  complaints: 214,
  sensitiveHits: 127
}

const opinionTrend = [
  { time: '周一', positive: 62, neutral: 18, negative: 6, sensitiveHits: 14 },
  { time: '周二', positive: 66, neutral: 17, negative: 7, sensitiveHits: 16 },
  { time: '周三', positive: 70, neutral: 16, negative: 6, sensitiveHits: 15 },
  { time: '周四', positive: 72, neutral: 15, negative: 9, sensitiveHits: 21 },
  { time: '周五', positive: 75, neutral: 14, negative: 10, sensitiveHits: 24 },
  { time: '周六', positive: 78, neutral: 13, negative: 12, sensitiveHits: 29 },
  { time: '周日', positive: 81, neutral: 11, negative: 8, sensitiveHits: 18 }
]

const opinionCategory = [
  { name: '排队拥堵', value: 93 },
  { name: '价格争议', value: 75 },
  { name: '卫生环境', value: 63 },
  { name: '服务态度', value: 58 },
  { name: '导览体验', value: 41 }
]

const opinionWordcloud = [
  { name: '夜景', value: 88 },
  { name: '排队', value: 76 },
  { name: '火锅', value: 72 },
  { name: '热情', value: 68 },
  { name: '价格', value: 60 },
  { name: '卫生', value: 44 },
  { name: '停车', value: 32 },
  { name: '导览', value: 28 }
]

const opinionComments = [
  { id: 'C001', region: '渝中区', scenic: '洪崖洞', score: 4, sentiment: 'positive', issue: '排队拥堵', time: '2026-04-30 10:21', content: '夜景很震撼，整体氛围很棒，就是人稍微有点多。' },
  { id: 'C002', region: '沙坪坝区', scenic: '磁器口', score: 2, sentiment: 'negative', issue: '排队拥堵', time: '2026-04-30 11:05', content: '中午排队太久，热门小吃点位缺少清晰导流。' },
  { id: 'C003', region: '武隆区', scenic: '天生三桥', score: 5, sentiment: 'positive', issue: '导览体验', time: '2026-04-30 11:18', content: '景色非常震撼，接驳效率比预期高。' },
  { id: 'C004', region: '南岸区', scenic: '南山一棵树', score: 3, sentiment: 'neutral', issue: '交通引导', time: '2026-04-30 11:48', content: '视野不错，但周边停车指引可以更清楚。' },
  { id: 'C005', region: '渝中区', scenic: '解放碑', score: 2, sentiment: 'negative', issue: '价格争议', time: '2026-04-30 12:06', content: '商圈周边停车比较紧张，步行导向也有点绕。' },
  { id: 'C006', region: '江北区', scenic: '两江夜游', score: 5, sentiment: 'positive', issue: '服务态度', time: '2026-04-30 12:20', content: '夜游体验不错，讲解和登船秩序明显改善。' },
  { id: 'C007', region: '渝中区', scenic: '洪崖洞周边商户', score: 2, sentiment: 'negative', issue: '价格争议', time: '2026-04-30 12:34', content: '部分小吃价格偏高，明码标价还可以更清晰。' },
  { id: 'C008', region: '沙坪坝区', scenic: '磁器口', score: 3, sentiment: 'neutral', issue: '卫生环境', time: '2026-04-30 13:05', content: '节假日人多时垃圾清运频次可以再高一点。' }
]

const opinionIssueRegions = {
  '排队拥堵': [
    { region: '沙坪坝区', value: 39 },
    { region: '渝中区', value: 31 },
    { region: '南岸区', value: 14 }
  ],
  '价格争议': [
    { region: '渝中区', value: 28 },
    { region: '南岸区', value: 16 },
    { region: '江北区', value: 11 }
  ],
  '卫生环境': [
    { region: '沙坪坝区', value: 19 },
    { region: '武隆区', value: 12 },
    { region: '渝中区', value: 10 }
  ],
  '服务态度': [
    { region: '江北区', value: 14 },
    { region: '渝中区', value: 13 },
    { region: '南岸区', value: 9 }
  ],
  '导览体验': [
    { region: '武隆区', value: 16 },
    { region: '渝中区', value: 11 },
    { region: '沙坪坝区', value: 8 }
  ]
}

const opinionReport = {
  highlights: [
    '磁器口在午间时段排队相关差评明显上升，建议加强导流和秩序维护。',
    '渝中区夜景类景点整体好评率维持高位，但价格敏感型投诉略有增加。',
    '武隆景区游客对自然景观评价较高，周边配套交通便利性仍有优化空间。'
  ]
}

const opinionRectification = [
  { target: '磁器口古镇', region: '沙坪坝区', issue: '排队拥堵', status: '处理中', owner: '沙坪坝区文旅部门', dueDate: '2026-05-02' },
  { target: '洪崖洞周边商户', region: '渝中区', issue: '价格争议', status: '待复核', owner: '渝中区市场监管', dueDate: '2026-05-03' },
  { target: '武隆景区接驳点', region: '武隆区', issue: '交通引导', status: '已完成', owner: '武隆区文旅部门', dueDate: '2026-04-30' }
]

const warningHandleLogs = {
  W001: [
    { time: '2026-04-30 10:35', action: '生成预警', operator: '系统', note: '洪崖洞瞬时客流超过阈值 95%。' },
    { time: '2026-04-30 10:50', action: '分流调度', operator: '渝中区文旅值班', note: '启动千厮门步行分流与停车引导。' }
  ],
  W002: [
    { time: '2026-04-30 11:10', action: '生成预警', operator: '系统', note: '商圈酒店房态连续 2 小时高于 85%。' }
  ],
  W003: [
    { time: '2026-04-30 11:35', action: '生成预警', operator: '系统', note: '负面评论和排队投诉同步抬升。' },
    { time: '2026-04-30 11:55', action: '现场整治', operator: '沙坪坝区文旅部门', note: '增加热门摊位引导员与单向排队护栏。' }
  ],
  W004: [
    { time: '2026-04-30 12:05', action: '生成预警', operator: '系统', note: '预约饱和率升至 93%。' }
  ],
  W005: [
    { time: '2026-04-30 12:20', action: '生成预警', operator: '系统', note: '口碑回升达到解除预警条件。' },
    { time: '2026-04-30 12:45', action: '完成复盘', operator: '江北区文旅部门', note: '讲解优化与登船秩序调整效果稳定。' }
  ],
  W006: [
    { time: '2026-04-30 13:10', action: '生成预警', operator: '系统', note: '停车余位连续下降，外围道路承压。' }
  ]
}

const warningReplay = {
  W001: {
    before: [
      { label: '排队时长', value: '47分钟' },
      { label: '拥挤指数', value: '95' },
      { label: '游客满意度', value: '78%' }
    ],
    after: [
      { label: '排队时长', value: '28分钟' },
      { label: '拥挤指数', value: '82' },
      { label: '游客满意度', value: '86%' }
    ],
    conclusion: '分时导流后高峰排队时长下降明显，建议节假日固定启用外圈分流路线。'
  },
  W003: {
    before: [
      { label: '差评占比', value: '14%' },
      { label: '排队投诉', value: '39条' },
      { label: '敏感词命中', value: '52次' }
    ],
    after: [
      { label: '差评占比', value: '8%' },
      { label: '排队投诉', value: '18条' },
      { label: '敏感词命中', value: '27次' }
    ],
    conclusion: '导流和秩序维护措施生效，负面舆情已回落到可控区间。'
  }
}

const configThresholds = [
  { key: 'flow_peak', label: '客流峰值阈值', value: 95, unit: '%', description: '用于判断热门景区客流红色预警。' },
  { key: 'booking_saturation', label: '预约饱和阈值', value: 90, unit: '%', description: '用于判断预约承载压力。' },
  { key: 'negative_ratio', label: '负评占比阈值', value: 12, unit: '%', description: '用于判断舆情预警触发条件。' },
  { key: 'service_complaints', label: '服务投诉阈值', value: 30, unit: '条', description: '用于判断单主题投诉聚集风险。' }
]

const configDictionary = {
  regions: [...regions],
  resourceTypes: ['景区', '住宿', '餐饮', '博物馆', '旅行社', '公共服务'],
  issueTags: ['排队拥堵', '价格争议', '卫生环境', '服务态度', '导览体验', '交通引导']
}

module.exports = {
  regions,
  ranges,
  dashboardOverview,
  dashboardMap,
  dashboardRealtimeTrend,
  dashboardRanks,
  warningList,
  flowSummary,
  flowTrend,
  flowHeatmap,
  flowProfile,
  flowPortrait,
  flowHotel,
  flowRoute,
  industrySummary,
  industryResources,
  industryMap,
  industryStatus,
  industryService,
  industryCompare,
  opinionSummary,
  opinionTrend,
  opinionCategory,
  opinionWordcloud,
  opinionComments,
  opinionIssueRegions,
  opinionReport,
  opinionRectification,
  warningHandleLogs,
  warningReplay,
  configThresholds,
  configDictionary
}
