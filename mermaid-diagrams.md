# 重庆智慧文旅驾驶舱 — Mermaid 图表汇总

---

## 图3-1 系统用例图

```mermaid
graph LR
    Admin((管理员/值班员))

    subgraph 重庆智慧文旅驾驶舱系统
        UC1[登录/注册]
        UC2[查看驾驶舱总览]
        UC3[查看文旅客流分析]
        UC4[查看文旅产业监测]
        UC5[查看文旅舆情分析]
        UC6[查看预警中心]
        UC7[处置预警事件]
        UC8[系统配置管理]
        UC9[按区县/时间筛选]
        UC10[查看预警详情与复盘]
        UC11[刷新模拟数据]
        UC12[配置预警阈值]
        UC13[管理数据字典]
    end

    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    UC2 --> UC9
    UC3 --> UC9
    UC4 --> UC9
    UC5 --> UC9
    UC6 --> UC10
    UC7 --> UC10
    UC8 --> UC11
    UC8 --> UC12
    UC8 --> UC13
```

---

## 图3-2 驾驶舱首页加载顺序图

```mermaid
sequenceDiagram
    participant U as 用户浏览器
    participant R as Vue Router
    participant D as DashboardView
    participant A as api/dashboard.js
    participant H as Axios(http.js)
    participant S as Express后端
    participant DS as dataService

    U->>R: 访问 /dashboard
    R->>R: beforeEach 检查 token
    R->>D: 加载 DashboardView 组件
    D->>D: onMounted()
    D->>A: loadMeta(): getRegions() + getRanges()
    A->>H: GET /api/meta/regions, /api/meta/ranges
    H->>S: 携带 Bearer Token 请求
    S->>S: authMiddleware 验证 JWT
    S->>DS: dataService.getRegions()
    DS-->>S: 返回区域列表
    S-->>H: { code: 0, data: [...] }
    H-->>A: AxiosResponse
    A-->>D: 设置 regions, ranges

    D->>A: loadData(): 并行调用 7 个接口
    Note over A: getOverview, getDashboardMap,<br/>getWarnings, getDashboardRealtime,<br/>getOpinionSummary, getDashboardKpi,<br/>getDashboardRanks
    A->>H: Promise.all([7个GET请求])
    H->>S: /api/dashboard/overview 等
    S->>DS: 调用对应 dataService 方法
    DS-->>S: 返回各项数据
    S-->>H: JSON 响应
    H-->>A: 7个 AxiosResponse
    A-->>D: 设置 overview, mapData, warnings 等
    D->>D: computed 属性驱动 ECharts 渲染
    D-->>U: 页面展示完成
```

---

## 图3-3 客流预警业务流程图

```mermaid
flowchart TD
    A[景区客流监测系统采集实时数据] --> B[dataService 获取 flowHeatmap 热度数据]
    B --> C{景区热度 >= flow_peak 阈值?}
    C -->|是| D[生成高等级客流预警 W001]
    C -->|否| E{热度 >= flow_peak - 10?}
    E -->|是| F[生成中等级客流预警]
    E -->|否| G[生成低等级客流预警]
    D --> H[预警列表展示于驾驶舱首页与预警中心]
    F --> H
    G --> H
    H --> I[值班员查看预警详情]
    I --> J[查看影响说明与建议措施]
    J --> K[标记为处理中, 启动处置]
    K --> L[记录处置日志 warningHandleLogs]
    L --> M[执行分流调度等现场措施]
    M --> N[标记为已完成]
    N --> O[生成复盘结果 warningReplay]
    O --> P[对比处置前后关键指标]
    P --> Q[更新 dashboardOverview 预警数]
```

---

## 图3-4 舆情预警业务流程图

```mermaid
flowchart TD
    A[游客评论数据采集<br/>opinionComments] --> B[情感分析标注<br/>positive/neutral/negative]
    B --> C[统计问题分类<br/>opinionCategory]
    C --> D{负评占比 >= negative_ratio 阈值?}
    D -->|是| E[生成舆情预警]
    D -->|否| F{服务投诉 >= service_complaints 阈值?}
    F -->|是| G[生成服务预警]
    F -->|否| H[记录观察，暂不预警]
    E --> I[预警展示于预警中心]
    G --> I
    I --> J[值班员查看预警详情]
    J --> K[查看问题区域分布<br/>opinionIssueRegions]
    K --> L[启动整改<br/>opinionRectification]
    L --> M[责任单位处理]
    M --> N{整改是否完成?}
    N -->|是| O[更新状态为已完成]
    N -->|否| P[继续跟踪，更新进度]
    P --> N
    O --> Q[计算整改完成率<br/>rectificationRate]
    Q --> R[更新舆情简报<br/>opinionReport]
```

---

## 图3-5 产业资源详情查看顺序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant IV as IndustryView
    participant A as api/dashboard.js
    participant S as Express后端
    participant DS as dataService

    U->>IV: 进入 /industry 页面
    IV->>IV: onMounted()
    IV->>A: loadMeta(): getRegions() + getRanges()
    A->>S: GET /api/meta/regions, /api/meta/ranges
    S-->>A: 返回元数据
    A-->>IV: 设置 regions, ranges

    IV->>A: loadData(): 并行请求 5 个接口
    Note over A: getIndustrySummary,<br/>getIndustryMap({region, type}),<br/>getIndustryStatus({region, type}),<br/>getIndustryService({region}),<br/>getIndustryCompare({region})
    A->>S: Promise.all([5个GET请求])
    S->>DS: dataService.getIndustryMap(region, type)
    DS->>DS: withRegionFilter 按区县筛选
    DS->>DS: 按 category 筛选资源类型
    DS-->>S: 返回筛选后资源列表
    S-->>A: JSON 响应
    A-->>IV: 设置 summary, mapData, statusList 等

    U->>IV: 切换资源类型筛选
    IV->>A: loadData(): 重新请求带 type 参数
    A->>S: GET /api/industry/status?type=景区
    S->>DS: getIndustryStatus({region, type: '景区'})
    DS-->>S: 返回景区类资源状态
    S-->>A: JSON 响应
    A-->>IV: 更新 statusList
    IV-->>U: 刷新资源状态表格
```

---

## 图4-1 系统总体架构图

```mermaid
graph TB
    subgraph 前端层["前端层 (Vue 3 + Vite)"]
        direction TB
        Views["页面视图<br/>DashboardView / FlowView<br/>IndustryView / OpinionView<br/>WarningView / ConfigView<br/>LoginView"]
        Components["公共组件<br/>BaseChart / PanelCard<br/>StatCard / ScreenFilterBar<br/>WordCloudList"]
        Router["Vue Router<br/>路由守卫 (Token检查)"]
        ApiLayer["API 封装层<br/>dashboard.js / auth.js"]
        Http["Axios 实例 (http.js)<br/>请求拦截: 注入 Bearer Token<br/>响应拦截: 401 自动跳转登录"]
        Utils["工具模块<br/>registerMap / chartTheme"]
    end

    subgraph 后端层["后端层 (Node.js + Express)"]
        direction TB
        Server["Express Server<br/>CORS / JSON解析"]
        AuthRoute["认证路由<br/>/api/auth/login<br/>/api/auth/register"]
        AuthMW["JWT 认证中间件<br/>authMiddleware"]
        BizRoute["业务路由<br/>/api/dashboard/* /api/flow/*<br/>/api/industry/* /api/opinion/*<br/>/api/warning/* /api/config/*"]
        DataSvc["dataService<br/>数据源策略切换"]
    end

    subgraph 数据层["数据层"]
        direction LR
        MockSvc["mockDataService<br/>内存 Mock 数据"]
        MySQLSvc["mysqlDataService<br/>MySQL 真实数据"]
        MockData["mockData.js<br/>种子数据"]
        MySQL[("MySQL<br/>cq_smart_tourism")]
    end

    Views --> Components
    Views --> ApiLayer
    Router --> Views
    ApiLayer --> Http
    Http -->|"HTTP 请求<br/>Vite Proxy /api"| Server
    Views --> Utils

    Server --> AuthRoute
    Server --> AuthMW
    AuthMW --> BizRoute
    BizRoute --> DataSvc
    DataSvc -->|"DATA_SOURCE=mock"| MockSvc
    DataSvc -->|"DATA_SOURCE=mysql"| MySQLSvc
    MockSvc --> MockData
    MySQLSvc --> MySQL
```

---

## 图4-2 系统功能模块图

```mermaid
graph TD
    System["重庆智慧文旅驾驶舱"]

    System --> M1["用户认证模块<br/>/login"]
    System --> M2["驾驶舱总览<br/>/dashboard"]
    System --> M3["文旅客流分析<br/>/flow"]
    System --> M4["文旅产业监测<br/>/industry"]
    System --> M5["文旅舆情分析<br/>/opinion"]
    System --> M6["预警中心<br/>/warning"]
    System --> M7["系统配置<br/>/config"]

    M1 --> M1A[登录]
    M1 --> M1B[注册]

    M2 --> M2A[核心指标卡片]
    M2 --> M2B[重庆地图态势]
    M2 --> M2C[实时趋势监测]
    M2 --> M2D[热门景区排行]
    M2 --> M2E[预警播报]
    M2 --> M2F[舆情口碑概况]

    M3 --> M3A[分时客流趋势]
    M3 --> M3B[景区热力分布]
    M3 --> M3C[游客来源画像]
    M3 --> M3D[游客年龄/偏好/停留]
    M3 --> M3E[住宿承载情况]
    M3 --> M3F[热门游玩线路]

    M4 --> M4A[产业资源汇总]
    M4 --> M4B[区县资源地图]
    M4 --> M4C[资源运行状态]
    M4 --> M4D[公共服务评分]
    M4 --> M4E[区县对比分析]

    M5 --> M5A[情感趋势分析]
    M5 --> M5B[问题分类排行]
    M5 --> M5C[高频词画像]
    M5 --> M5D[评论样本清单]
    M5 --> M5E[整改跟踪]
    M5 --> M5F[舆情简报]

    M6 --> M6A[预警统计卡片]
    M6 --> M6B[预警事件列表]
    M6 --> M6C[预警详情]
    M6 --> M6D[处置操作]
    M6 --> M6E[处置日志时间线]
    M6 --> M6F[复盘结果对比]

    M7 --> M7A[预警阈值配置]
    M7 --> M7B[数据字典管理]
    M7 --> M7C[时间范围配置]
    M7 --> M7D[模拟数据刷新]
```

---

## 图4-3 后端服务结构类图

```mermaid
classDiagram
    class ExpressServer {
        +cors()
        +json()
        +use(authRoutes)
        +use(authMiddleware, routes)
        +bootstrap()
    }

    class AuthMiddleware {
        +authMiddleware(req, res, next)
        +JWT_SECRET: string
    }

    class AuthRoutes {
        +POST /auth/login
        +POST /auth/register
    }

    class BusinessRoutes {
        +GET /dashboard/*
        +GET /flow/*
        +GET /industry/*
        +GET /opinion/*
        +GET /warning/*
        +GET|PUT|POST /config/*
        -asyncHandler(handler)
    }

    class DataService {
        <<interface>>
        +getRegions()
        +getDashboardOverview()
        +getDashboardMap(query)
        +getFlowSummary()
        +getFlowTrend(query)
        +getIndustryMap(query)
        +getOpinionSummary(query)
        +getWarningList(query)
        +getWarningDetail(id)
        +handleWarning(id, payload)
        +getConfigThresholds()
        +updateConfigThresholds(items)
        +refreshMockData()
    }

    class MockDataService {
        -state: Object
        +refreshOverview()
        +refreshRuntimeData()
        +applyWarningStatus(id, status, note)
        +getRegions()
        +getDashboardOverview()
        +getWarningList(params)
        +handleWarning(id, payload)
        +refreshMockData()
    }

    class MysqlDataService {
        +getRegions()
        +getDashboardOverview()
        +getFlowTrend(query)
        +getWarningDetail(id)
        +handleWarning(id, payload)
    }

    class QueryData {
        +withRegionFilter(items, region)
        +summarizeWarnings(warnings)
        +getRegionMap(state, region)
        +getFlowTrend(state, region)
        +getWarnings(state, params)
        +getOpinionSummary(state, region)
        +recalculateWarnings(state)
    }

    class DBPool {
        -pool: ConnectionPool
        +getPool()
        +query(sql, params)
        +testConnection()
    }

    class MockData {
        +regions
        +dashboardOverview
        +dashboardMap
        +warningList
        +flowHeatmap
        +opinionComments
        +configThresholds
    }

    ExpressServer --> AuthMiddleware
    ExpressServer --> AuthRoutes
    ExpressServer --> BusinessRoutes
    BusinessRoutes --> DataService
    DataService <|.. MockDataService : DATA_SOURCE=mock
    DataService <|.. MysqlDataService : DATA_SOURCE=mysql
    MockDataService --> QueryData
    MockDataService --> MockData
    MysqlDataService --> DBPool
```

---

## 图4-4 核心业务数据模型类图

```mermaid
classDiagram
    class Region {
        +int id
        +string name
        +int sort_order
    }

    class DashboardOverview {
        +int id
        +string label
        +string value
        +string trend
        +string tip
        +string type
    }

    class DashboardMap {
        +int id
        +string region_name
        +int heat
        +int resources
        +decimal tourists
        +int warnings
    }

    class Warning {
        +string id
        +string title
        +string region_name
        +string level
        +string type
        +string time
        +string status
        +string source
        +string target
        +string suggestion
        +string impact
    }

    class WarningHandleLog {
        +int id
        +string warning_id
        +string time
        +string action
        +string operator
        +string note
    }

    class WarningReplay {
        +string warning_id
        +string phase
        +string metric_label
        +string metric_value
        +string conclusion
    }

    class FlowHeatmap {
        +int id
        +string scenic_name
        +string region_name
        +int heat
    }

    class FlowHotel {
        +int id
        +string area_name
        +string county_name
        +string region_name
        +string occupancy
        +string capacity
    }

    class IndustryResource {
        +int id
        +string name
        +string region_name
        +string category
        +string status
        +string reserve_rate
    }

    class OpinionComment {
        +string id
        +string region_name
        +string scenic
        +int score
        +string sentiment
        +datetime time
        +string content
    }

    class OpinionRectification {
        +int id
        +string target
        +string region_name
        +string issue
        +string status
        +string owner
        +date due_date
    }

    class ConfigThreshold {
        +int id
        +string threshold_key
        +string label
        +int value
        +string unit
        +string description
    }

    Region "1" --> "*" DashboardMap : region_name
    Region "1" --> "*" Warning : region_name
    Region "1" --> "*" FlowHeatmap : region_name
    Region "1" --> "*" IndustryResource : region_name
    Region "1" --> "*" OpinionComment : region_name
    Region "1" --> "*" OpinionRectification : region_name
    Warning "1" --> "*" WarningHandleLog : warning_id
    Warning "1" --> "0..1" WarningReplay : warning_id
    ConfigThreshold ..> Warning : 阈值触发预警
    OpinionComment ..> OpinionRectification : 差评触发整改
    FlowHeatmap ..> Warning : 热度触发客流预警
```

---

## 图4-5 驾驶舱首页布局图

```mermaid
graph TD
    subgraph 页面头部
        Title["页面标题: 重庆文旅运行驾驶舱"]
        Filter["ScreenFilterBar<br/>区县筛选 + 时间范围"]
    end

    subgraph 指标卡片行["stats-grid-six 六列指标卡片"]
        S1["游客总量<br/>131.2万"]
        S2["景区接待量<br/>47.8万"]
        S3["住宿入住率<br/>83%"]
        S4["投诉量"]
        S5["好评率"]
        S6["预警数"]
    end

    subgraph 主面板区["panel-grid 面板网格"]
        subgraph 第一行
            Map["span-8<br/>全市文旅态势总览<br/>重庆地图 + 气泡散点"]
            Warn["span-4<br/>重点预警播报<br/>预警列表"]
        end
        subgraph 第二行
            Realtime["span-6<br/>实时趋势区<br/>客流/预约率/舆情波动"]
            HotScenic["span-3<br/>热门景区排行"]
            GrowthRegion["span-3<br/>区县增长排行"]
        end
        subgraph 第三行
            Opinion["span-6<br/>舆情口碑概况<br/>好评/中评/差评饼图"]
            Complaint["span-6<br/>投诉热点点位<br/>投诉排行列表"]
        end
    end

    页面头部 --> 指标卡片行 --> 主面板区
```

---

## 图4-6 前端页面路由结构图

```mermaid
graph TD
    Root["/"] --> Login["/login<br/>LoginView<br/>公开页面"]
    Root --> Layout["AppLayout<br/>包裹所有业务页面"]

    Layout --> Dashboard["/dashboard<br/>DashboardView<br/>驾驶舱总览"]
    Layout --> Flow["/flow<br/>FlowView<br/>文旅客流分析"]
    Layout --> Industry["/industry<br/>IndustryView<br/>文旅产业监测"]
    Layout --> Opinion["/opinion<br/>OpinionView<br/>文旅舆情分析"]
    Layout --> Warning["/warning<br/>WarningView<br/>预警中心"]
    Layout --> Config["/config<br/>ConfigView<br/>系统配置"]

    Root -->|"redirect"| Dashboard

    style Login fill:#f0f4f8,stroke:#7a8ea0
    style Layout fill:#dce3ea,stroke:#4a90d9
    style Dashboard fill:#e8eef5,stroke:#4a90d9
    style Flow fill:#e8eef5,stroke:#4a90d9
    style Industry fill:#e8eef5,stroke:#4a90d9
    style Opinion fill:#e8eef5,stroke:#4a90d9
    style Warning fill:#e8eef5,stroke:#e8864a
    style Config fill:#e8eef5,stroke:#3db87a
```

---

## 图4-7 接口调用流程图

```mermaid
flowchart LR
    A["Vue 页面组件<br/>(DashboardView等)"] -->|"调用"| B["API 封装层<br/>dashboard.js / auth.js"]
    B -->|"调用"| C["Axios 实例<br/>http.js"]
    C -->|"注入 Token<br/>请求拦截器"| D["HTTP 请求<br/>GET/POST/PUT"]
    D -->|"Vite 代理<br/>/api → :3000"| E["Express Server<br/>server.js"]
    E -->|"/api/auth/*"| F["authRoutes<br/>登录/注册"]
    E -->|"authMiddleware<br/>JWT 验证"| G["businessRoutes<br/>业务路由"]
    G -->|"asyncHandler"| H["dataService<br/>数据服务"]
    H -->|"mock"| I["mockDataService<br/>内存数据"]
    H -->|"mysql"| J["mysqlDataService<br/>MySQL查询"]
    I -->|"queryData<br/>过滤/聚合"| K["respond.success()"]
    J -->|"db/pool.query()"| K
    K -->|"JSON 响应"| L["Axios 响应"]
    L -->|"401 → 跳转登录<br/>200 → 返回数据"| A
```

---

## 图4-8 预警处置闭环图

```mermaid
flowchart TD
    A["预警生成<br/>系统自动检测阈值触发"] --> B["预警列表<br/>/warning/list"]
    B --> C["预警详情<br/>/warning/detail/:id<br/>影响说明 + 建议措施"]
    C --> D{"值班员操作"}
    D -->|"标记处理中"| E["启动处置<br/>handleWarning(id, status='处理中')"]
    D -->|"标记已完成"| G["办结确认<br/>handleWarning(id, status='已完成')"]
    E --> F["处置日志记录<br/>/warning/logs/:id<br/>warningHandleLogs"]
    F --> G
    G --> H["生成复盘结果<br/>/warning/replay/:id<br/>warningReplay"]
    H --> I["处置前后指标对比<br/>before vs after"]
    I --> J["结论与建议<br/>conclusion"]
    J --> K["刷新 dashboardOverview<br/>预警数更新"]
    K --> B

    style A fill:#e8eef5,stroke:#e05555
    style G fill:#e8eef5,stroke:#3db87a
    style H fill:#e8eef5,stroke:#4a90d9
```

---

## 图4-3（顺序图） 驾驶舱首页数据加载顺序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant V as DashboardView
    participant API as api/dashboard.js
    participant AX as Axios(http.js)
    participant EX as Express Server
    participant MW as authMiddleware
    participant R as routes/index.js
    participant DS as dataService
    participant QD as queryData

    U->>V: 进入 /dashboard
    V->>V: onMounted()

    rect rgb(240,244,248)
        Note over V,DS: 阶段一：加载元数据
        V->>API: getRegions() + getRanges()
        API->>AX: GET /meta/regions, /meta/ranges
        AX->>EX: HTTP 请求 (Bearer Token)
        EX->>MW: 验证 JWT
        MW->>R: next()
        R->>DS: dataService.getRegions()
        DS-->>R: regions 数组
        R-->>EX: success(data)
        EX-->>AX: JSON
        AX-->>API: response
        API-->>V: regions, ranges
    end

    rect rgb(232,238,245)
        Note over V,QD: 阶段二：并行加载 7 组业务数据
        V->>API: Promise.all([7个请求])
        par 并行请求
            API->>AX: GET /dashboard/overview
            API->>AX: GET /dashboard/map?region=all
            API->>AX: GET /dashboard/warnings
            API->>AX: GET /dashboard/realtime?region=all
            API->>AX: GET /opinion/summary?region=all
            API->>AX: GET /dashboard/kpi
            API->>AX: GET /dashboard/ranks?region=all
        end
        AX->>EX: 7个HTTP请求
        EX->>R: 路由分发
        R->>DS: 调用 dataService 方法
        DS->>QD: getRegionMap / getWarnings 等
        QD-->>DS: 筛选聚合结果
        DS-->>R: 业务数据
        R-->>EX: success(data)
        EX-->>AX: 7个JSON响应
        AX-->>V: 设置响应式数据
    end

    V->>V: computed 驱动 ECharts 渲染
    V-->>U: 首页完整展示
```

---

## 图4-4（顺序图） 预警处置顺序图

```mermaid
sequenceDiagram
    participant U as 值班员
    participant WV as WarningView
    participant API as api/dashboard.js
    participant EX as Express后端
    participant DS as dataService(mock)
    participant ST as state(内存数据)

    U->>WV: 进入 /warning 页面
    WV->>WV: onMounted()
    WV->>API: getWarningList(params)
    API->>EX: GET /api/warning/list
    EX->>DS: getWarningList({region, level, type, status})
    DS->>DS: queryData.getWarnings() 筛选
    DS-->>EX: 预警列表
    EX-->>WV: 展示预警列表

    U->>WV: 点击某条预警 (W001)
    WV->>API: getWarningDetail('W001')
    API->>EX: GET /api/warning/detail/W001
    EX->>DS: getWarningDetail('W001')
    DS->>ST: 查找 warningList + warningHandleLogs + warningReplay
    DS-->>EX: 预警详情 + 日志 + 复盘
    EX-->>WV: 展示详情/日志/复盘

    U->>WV: 点击"标记处理中"
    WV->>API: handleWarning('W001', {status: '处理中'})
    API->>EX: POST /api/warning/handle/W001
    EX->>DS: handleWarning('W001', payload)
    DS->>ST: warning.status = '处理中'
    DS->>ST: warningHandleLogs[W001].push(日志)
    DS->>DS: refreshOverview() 更新概览数据
    DS-->>EX: {success: true, warning}
    EX-->>WV: 操作成功

    WV->>WV: loadData() 刷新列表
    WV-->>U: 展示更新后的状态

    U->>WV: 点击"标记已完成"
    WV->>API: handleWarning('W001', {status: '已完成'})
    API->>EX: POST /api/warning/handle/W001
    EX->>DS: handleWarning('W001', {status: '已完成'})
    DS->>ST: warning.status = '已完成'
    DS->>ST: 生成 warningReplay[W001]
    DS->>ST: warningHandleLogs[W001].push(办结日志)
    DS->>DS: refreshOverview()
    DS-->>EX: {success: true, warning}
    EX-->>WV: 操作成功
    WV->>WV: loadData() 刷新
    WV-->>U: 显示复盘结果图表
```

---

## 图4-5（顺序图） 系统配置与模拟数据刷新顺序图

```mermaid
sequenceDiagram
    participant U as 管理员
    participant CV as ConfigView
    participant API as api/dashboard.js
    participant EX as Express后端
    participant DS as mockDataService
    participant QD as queryData
    participant ST as state(内存数据)

    U->>CV: 进入 /config 页面
    CV->>API: getConfigThresholds() + getConfigDictionary()
    API->>EX: GET /api/config/thresholds, /api/config/dictionary
    EX->>DS: getConfigThresholds()
    DS-->>EX: 阈值列表
    EX-->>CV: 展示阈值配置表单

    U->>CV: 修改客流峰值阈值为 90
    CV->>API: updateConfigThresholds([{key:'flow_peak', value:90}])
    API->>EX: PUT /api/config/thresholds
    EX->>DS: updateConfigThresholds(items)
    DS->>ST: 更新 configThresholds
    DS->>QD: recalculateWarnings(state)
    QD->>ST: 按新阈值重新计算所有预警等级
    DS->>DS: refreshOverview() 更新概览指标
    DS-->>EX: 更新后的阈值列表
    EX-->>CV: 保存成功

    U->>CV: 点击"刷新模拟数据"
    CV->>API: refreshMockData()
    API->>EX: POST /api/config/refresh
    EX->>DS: refreshMockData()
    DS->>ST: 注入新评论数据到 opinionComments
    DS->>ST: 更新 flowHeatmap 热度
    DS->>QD: recalculateWarnings(state)
    DS->>DS: refreshOverview()
    DS-->>EX: {refreshedAt, message}
    EX-->>CV: 刷新完成
    CV-->>U: 提示"模拟数据已刷新"
```

---

## 图4-6（顺序图） 文旅舆情分析数据加载顺序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant OV as OpinionView
    participant API as api/dashboard.js
    participant EX as Express后端
    participant DS as dataService
    participant QD as queryData

    U->>OV: 进入 /opinion 页面
    OV->>OV: onMounted()
    OV->>API: loadMeta(): getRegions() + getRanges()
    API->>EX: GET /meta/regions, /meta/ranges
    EX-->>API: 区域与时间范围
    API-->>OV: 设置 regions, ranges

    OV->>API: loadData(): 并行调用 8 个接口
    par 并行请求
        API->>EX: GET /opinion/summary
        API->>EX: GET /opinion/trend
        API->>EX: GET /opinion/category
        API->>EX: GET /opinion/wordcloud
        API->>EX: GET /opinion/comments
        API->>EX: GET /opinion/issue-regions
        API->>EX: GET /opinion/report
        API->>EX: GET /opinion/rectification
    end
    EX->>DS: 调用对应 dataService 方法
    DS->>QD: getOpinionSummary / getOpinionComments 等
    QD-->>DS: 按 region, sentiment, issue 筛选
    DS-->>EX: 各项数据
    EX-->>OV: 8组响应数据
    OV-->>U: 页面展示完成

    U->>OV: 点击"排队拥堵"问题分类
    OV->>OV: handleCategoryClick('排队拥堵')
    OV->>OV: issueFilter = '排队拥堵'
    OV->>API: loadData() 带 issue='排队拥堵'
    API->>EX: GET /opinion/comments?issue=排队拥堵
    EX->>DS: getOpinionComments({issue:'排队拥堵'})
    DS->>QD: 按问题标签过滤评论
    QD-->>DS: 筛选后评论列表
    DS-->>EX: 响应
    EX-->>OV: 更新评论清单
    OV-->>U: 展示联动筛选结果
```

---

## ER图（数据库表关系图）

> 陈氏（Chen）符号：**方框** = 实体，**圆圈** = 属性，**菱形** = 关系，边上数字为基数
>
> 无外键的独立表（系统用户、数据字典、驾驶舱概览、客流汇总、产业汇总、舆情汇总等统计/配置表）不参与关系连线。

```mermaid
graph TB
    %% ===== 核心实体（方框）=====
    E_regions[区县]
    E_dash_map[驾驶舱地图]
    E_warnings[预警事件]
    E_logs[预警处置日志]
    E_replay_m[复盘指标]
    E_replay_s[复盘摘要]
    E_config[预警阈值配置]
    E_flow_heat[景区热力图]
    E_flow_hotel[住宿承载]
    E_flow_trend[客流趋势]
    E_flow_route[游览线路]
    E_ind_map[产业资源地图]
    E_ind_status[产业资源状态]
    E_opinion[用户评论]
    E_rectify[整改追踪]

    %% ===== 关系菱形（菱形）=====
    R1{包含地图}
    R2{关联预警}
    R3{热力分布}
    R4{住宿分布}
    R5{客流趋势}
    R6{游览线路}
    R7{资源分布}
    R8{资源状态}
    R9{用户评论}
    R10{整改追踪}
    R11{处置日志}
    R12{复盘指标}
    R13{复盘摘要}
    R14{阈值触发}

    %% ===== 区县属性（圆圈）=====
    rId((编号))
    rName((区县名称))
    rSort((排序))

    %% ===== 预警事件属性 =====
    wId((预警编号))
    wTitle((标题))
    wLevel((等级))
    wType((类型))
    wStatus((处置状态))
    wTime((触发时间))
    wSource((数据来源))
    wTarget((影响对象))

    %% ===== 预警处置日志属性 =====
    lId((编号))
    lTime((操作时间))
    lAction((操作动作))
    lOp((操作人))
    lNote((备注))

    %% ===== 预警阈值配置属性 =====
    cId((编号))
    cKey((阈值键名))
    cVal((阈值))
    cLabel((显示名称))
    cUnit((单位))
    cDesc((描述))

    %% ===== 用户评论属性 =====
    oId((评论编号))
    oScenic((景区名称))
    oScore((评分))
    oSent((情感倾向))
    oContent((评论内容))
    oTime((评论时间))

    %% ===== 住宿承载属性 =====
    hId((编号))
    hArea((区域名称))
    hCounty((所属区县))
    hOcc((入住率))
    hCap((承载量))

    %% ===== 驾驶舱地图属性 =====
    dmId((编号))
    dmHeat((热度指数))
    dmResources((资源总数))
    dmTourists((游客量))
    dmWarnings((预警数))

    %% ===== 景区热力图属性 =====
    fhId((编号))
    fhScenic((景区名称))
    fhHeat((热度值))

    %% ===== 客流趋势属性 =====
    ftId((编号))
    ftTimeSlot((时间段))
    ftValue((客流量))

    %% ===== 游览线路属性 =====
    frId((编号))
    frName((线路名称))
    frPath((途经节点))
    frScore((热度评分))

    %% ===== 产业资源地图属性 =====
    imId((编号))
    imResources((资源总数))
    imOpenRate((开放率))
    imServiceRate((服务评分率))

    %% ===== 产业资源状态属性 =====
    isId((编号))
    isName((资源名称))
    isCategory((资源类型))
    isStatus((运行状态))
    isReserveRate((预约率))

    %% ===== 整改追踪属性 =====
    rtId((编号))
    rtTarget((整改对象))
    rtIssue((问题类型))
    rtStatus((整改状态))
    rtOwner((责任单位))
    rtDueDate((截止日期))

    %% ===== 复盘指标属性 =====
    rmId((编号))
    rmPhase((处置阶段))
    rmLabel((指标名称))
    rmValue((指标值))

    %% ===== 复盘摘要属性 =====
    rsId((编号))
    rsConclusion((处置结论))

    %% ===== 属性连线 =====
    E_regions --- rId
    E_regions --- rName
    E_regions --- rSort

    E_warnings --- wId
    E_warnings --- wTitle
    E_warnings --- wLevel
    E_warnings --- wType
    E_warnings --- wStatus
    E_warnings --- wTime
    E_warnings --- wSource
    E_warnings --- wTarget

    E_logs --- lId
    E_logs --- lTime
    E_logs --- lAction
    E_logs --- lOp
    E_logs --- lNote

    E_config --- cId
    E_config --- cKey
    E_config --- cVal
    E_config --- cLabel
    E_config --- cUnit
    E_config --- cDesc

    E_opinion --- oId
    E_opinion --- oScenic
    E_opinion --- oScore
    E_opinion --- oSent
    E_opinion --- oContent
    E_opinion --- oTime

    E_flow_hotel --- hId
    E_flow_hotel --- hArea
    E_flow_hotel --- hCounty
    E_flow_hotel --- hOcc
    E_flow_hotel --- hCap

    E_dash_map --- dmId
    E_dash_map --- dmHeat
    E_dash_map --- dmResources
    E_dash_map --- dmTourists
    E_dash_map --- dmWarnings

    E_flow_heat --- fhId
    E_flow_heat --- fhScenic
    E_flow_heat --- fhHeat

    E_flow_trend --- ftId
    E_flow_trend --- ftTimeSlot
    E_flow_trend --- ftValue

    E_flow_route --- frId
    E_flow_route --- frName
    E_flow_route --- frPath
    E_flow_route --- frScore

    E_ind_map --- imId
    E_ind_map --- imResources
    E_ind_map --- imOpenRate
    E_ind_map --- imServiceRate

    E_ind_status --- isId
    E_ind_status --- isName
    E_ind_status --- isCategory
    E_ind_status --- isStatus
    E_ind_status --- isReserveRate

    E_rectify --- rtId
    E_rectify --- rtTarget
    E_rectify --- rtIssue
    E_rectify --- rtStatus
    E_rectify --- rtOwner
    E_rectify --- rtDueDate

    E_replay_m --- rmId
    E_replay_m --- rmPhase
    E_replay_m --- rmLabel
    E_replay_m --- rmValue

    E_replay_s --- rsId
    E_replay_s --- rsConclusion

    %% ===== 实体-关系-实体（附基数）=====
    E_regions ---|1| R1
    R1 ---|N| E_dash_map

    E_regions ---|1| R2
    R2 ---|N| E_warnings

    E_regions ---|1| R3
    R3 ---|N| E_flow_heat

    E_regions ---|1| R4
    R4 ---|N| E_flow_hotel

    E_regions ---|1| R5
    R5 ---|N| E_flow_trend

    E_regions ---|1| R6
    R6 ---|N| E_flow_route

    E_regions ---|1| R7
    R7 ---|N| E_ind_map

    E_regions ---|1| R8
    R8 ---|N| E_ind_status

    E_regions ---|1| R9
    R9 ---|N| E_opinion

    E_regions ---|1| R10
    R10 ---|N| E_rectify

    E_warnings ---|1| R11
    R11 ---|N| E_logs

    E_warnings ---|1| R12
    R12 ---|N| E_replay_m

    E_warnings ---|1| R13
    R13 ---|1| E_replay_s

    E_config ---|N| R14
    R14 ---|N| E_warnings
```

---

## 部署图

```mermaid
graph TB
    subgraph 客户端["客户端 (浏览器)"]
        Browser["Chrome / Edge / Firefox<br/>Vue 3 SPA"]
    end

    subgraph 前端服务器["前端开发服务器"]
        Vite["Vite Dev Server<br/>http://localhost:5173<br/>HMR 热更新"]
        Proxy["Vite Proxy<br/>/api → http://localhost:3000"]
    end

    subgraph 后端服务器["后端应用服务器"]
        Node["Node.js Runtime"]
        Express["Express Server<br/>http://localhost:3000"]
        CORS["CORS 中间件"]
        JWT["JWT 认证中间件"]
    end

    subgraph 数据层["数据存储"]
        Mock["Mock 数据源<br/>mockData.js 内存数据"]
        MySQL[("MySQL 5.7+<br/>cq_smart_tourism<br/>:3306")]
    end

    Browser -->|"HTTP/HTTPS"| Vite
    Vite --> Proxy
    Proxy -->|"API 请求转发"| Express
    Express --> CORS
    CORS --> JWT
    JWT --> Express
    Express -->|"DATA_SOURCE=mock"| Mock
    Express -->|"DATA_SOURCE=mysql"| MySQL

    style Browser fill:#e8eef5,stroke:#4a90d9
    style Vite fill:#e8eef5,stroke:#3db87a
    style Express fill:#e8eef5,stroke:#e8864a
    style MySQL fill:#e8eef5,stroke:#9b59b6
```
