# 补充顺序图

---

## 图3-2 用户登录与访问控制顺序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant LV as LoginView
    participant R as Vue Router
    participant API as api/auth.js
    participant AX as Axios(http.js)
    participant EX as Express Server
    participant AR as authRoutes
    participant MW as authMiddleware
    participant BR as businessRoutes
    participant DS as dataService

    U->>LV: 进入登录页面
    U->>LV: 输入用户名和密码
    LV->>API: login({username, password})
    API->>AX: POST /api/auth/login
    AX->>EX: HTTP 请求
    EX->>AR: /api/auth/login
    AR->>AR: 校验用户名和密码
    alt 校验失败
        AR-->>AX: {code: 401, message: 用户名或密码错误}
        AX-->>LV: 提示登录失败
    else 校验通过
        AR->>AR: 生成 JWT Token
        AR-->>AX: {code: 0, data: {token, username, role}}
        AX-->>API: AxiosResponse
        API-->>LV: 返回登录结果
        LV->>LV: localStorage 保存 token 和用户信息
        LV->>R: router.push(/dashboard)
        R->>R: 跳转至驾驶舱总览页面
    end

    Note over U,DS: 后续业务页面访问控制

    U->>R: 访问业务页面(如 /flow)
    R->>R: beforeEach 路由守卫检查 token
    alt token 不存在
        R-->>U: 重定向至 /login
    else token 存在
        R->>R: 允许进入业务页面
    end

    Note over U,DS: 业务接口请求鉴权

    U->>AX: 前端请求业务接口
    AX->>AX: 请求拦截器自动注入 Bearer Token
    AX->>EX: HTTP 请求 (Authorization: Bearer xxx)
    EX->>MW: authMiddleware 校验 Token
    alt Token 无效或过期
        MW-->>AX: {code: 401, message: 令牌无效或已过期}
        AX->>AX: 响应拦截器检测 401
        AX->>LV: 清除本地 token, 跳转登录页
    else Token 有效
        MW->>BR: next(), 继续处理业务请求
        BR->>DS: 调用 dataService 方法
        DS-->>BR: 返回业务数据
        BR-->>EX: success(data)
        EX-->>AX: JSON 响应
        AX-->>U: 展示业务数据
    end
```

---

## 图3-3 驾驶舱首页数据加载顺序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant DV as DashboardView
    participant API as api/dashboard.js
    participant AX as Axios(http.js)
    participant EX as Express Server
    participant RT as routes/index.js
    participant DS as dataService
    participant QD as queryData

    U->>DV: 登录成功后进入驾驶舱总览页面
    DV->>DV: onMounted()

    rect rgb(240,244,248)
        Note over DV,DS: 阶段一: 加载元数据
        DV->>API: getRegions() + getRanges()
        API->>AX: GET /meta/regions, /meta/ranges
        AX->>EX: HTTP 请求(Bearer Token)
        EX->>RT: 路由分发
        RT->>DS: dataService.getRegions()
        DS-->>RT: 区域列表
        RT-->>EX: success(data)
        EX-->>AX: JSON 响应
        AX-->>DV: 设置 regions, ranges
    end

    rect rgb(232,238,245)
        Note over DV,QD: 阶段二: 并行加载首页核心数据
        DV->>API: Promise.all 并行请求
        par 核心指标
            API->>AX: GET /dashboard/overview
        and 地图态势
            API->>AX: GET /dashboard/map
        and 实时趋势
            API->>AX: GET /dashboard/realtime
        and 排行数据
            API->>AX: GET /dashboard/ranks
        and 预警公告
            API->>AX: GET /dashboard/warnings
        and 关键态势
            API->>AX: GET /dashboard/kpi
        and 舆情概况
            API->>AX: GET /opinion/summary
        end
        AX->>EX: 7 个 HTTP 请求
        EX->>RT: 路由分发至对应处理器
        RT->>DS: 调用 dataService 各方法
        DS->>QD: getRegionMap / getDashboardRealtime / getWarnings 等
        QD-->>DS: 按区县和时间范围筛选聚合
        DS-->>RT: 各模块业务数据
        RT-->>EX: success(data)
        EX-->>AX: 7 个 JSON 响应
        AX-->>API: AxiosResponse
        API-->>DV: 设置 overview, mapData, realtimeSeries, ranks, warnings, kpi, opinionSummary
    end

    DV->>DV: computed 属性驱动 ECharts 渲染
    Note over DV: 渲染指标卡、重庆地图、<br/>实时趋势图、排行榜、<br/>预警播报、舆情饼图
    DV-->>U: 页面展示重庆文旅整体运行态势
```

---

## 图3-4 预警处置顺序图

```mermaid
sequenceDiagram
    participant U as 值班员
    participant WV as WarningView
    participant API as api/dashboard.js
    participant AX as Axios(http.js)
    participant EX as Express Server
    participant DS as dataService
    participant ST as state(内存数据)

    U->>WV: 进入预警中心页面
    WV->>WV: onMounted()

    rect rgb(240,244,248)
        Note over WV,DS: 加载预警列表与统计
        WV->>API: getWarningList(params) + getWarningSummary(params)
        API->>AX: GET /warning/list, /warning/summary
        AX->>EX: HTTP 请求
        EX->>DS: getWarningList / getWarningSummary
        DS-->>EX: 预警列表 + 统计信息(总量/高/中/低)
        EX-->>WV: 展示预警列表和统计卡片
    end

    U->>WV: 点击某条预警事件(W001)
    WV->>API: getWarningDetail(W001)
    API->>AX: GET /warning/detail/W001
    AX->>EX: HTTP 请求
    EX->>DS: getWarningDetail(W001)
    DS->>ST: 查找预警详情 + 处置日志 + 复盘结果
    DS-->>EX: 预警详情(等级/类型/区域/触发原因/建议措施)
    EX-->>AX: JSON 响应
    AX-->>WV: 展示预警详情面板

    U->>WV: 填写处置状态和处理说明
    U->>WV: 点击标记处理中
    WV->>API: handleWarning(W001, {status: 处理中, operator: 驾驶舱值班员})
    API->>AX: POST /warning/handle/W001
    AX->>EX: HTTP 请求
    EX->>DS: handleWarning(W001, payload)
    DS->>ST: 更新 warning.status = 处理中
    DS->>ST: warningHandleLogs 记录处置日志
    DS->>DS: refreshOverview() 更新概览数据
    DS-->>EX: {success: true, warning}
    EX-->>WV: 操作成功
    WV->>WV: loadData() 刷新列表

    U->>WV: 点击标记已完成
    WV->>API: handleWarning(W001, {status: 已完成})
    API->>AX: POST /warning/handle/W001
    AX->>EX: HTTP 请求
    EX->>DS: handleWarning(W001, {status: 已完成})
    DS->>ST: 更新 warning.status = 已完成
    DS->>ST: warningHandleLogs 记录办结日志
    DS->>ST: 生成 warningReplay 复盘结果(处置前后指标对比)
    DS->>DS: refreshOverview()
    DS-->>EX: {success: true, warning}
    EX-->>WV: 操作成功

    WV->>API: loadData() 刷新预警详情/处置日志/复盘信息
    API->>EX: GET /warning/detail/W001
    EX->>DS: getWarningDetail(W001)
    DS-->>EX: 更新后的详情 + 日志 + 复盘
    EX-->>WV: 展示完整处置闭环
    WV-->>U: 显示处置日志时间线和复盘结果图表
```

---

## 图3-5 系统配置与模拟数据刷新顺序图

```mermaid
sequenceDiagram
    participant U as 管理员
    participant CV as ConfigView
    participant API as api/dashboard.js
    participant AX as Axios(http.js)
    participant EX as Express Server
    participant DS as mockDataService
    participant QD as queryData
    participant ST as state(内存数据)

    U->>CV: 进入系统配置页面
    CV->>CV: onMounted()

    rect rgb(240,244,248)
        Note over CV,DS: 加载配置数据
        CV->>API: getConfigThresholds() + getConfigDictionary() + getRanges()
        API->>AX: GET /config/thresholds, /config/dictionary, /meta/ranges
        AX->>EX: HTTP 请求
        EX->>DS: getConfigThresholds() / getConfigDictionary()
        DS-->>EX: 预警阈值列表 + 基础字典配置
        EX-->>AX: JSON 响应
        AX-->>CV: 展示阈值配置表单和字典管理
    end

    rect rgb(232,238,245)
        Note over U,ST: 修改预警阈值
        U->>CV: 修改客流峰值阈值为 90
        CV->>API: updateConfigThresholds([{key: flow_peak, value: 90}])
        API->>AX: PUT /config/thresholds
        AX->>EX: HTTP 请求
        EX->>DS: updateConfigThresholds(items)
        DS->>ST: 更新 configThresholds 配置
        DS->>QD: recalculateWarnings(state)
        QD->>ST: 按新阈值重新计算所有预警等级
        DS->>DS: refreshOverview() 更新首页指标
        DS-->>EX: 更新后的阈值列表
        EX-->>CV: 保存成功
    end

    rect rgb(240,244,248)
        Note over U,ST: 刷新模拟数据
        U->>CV: 点击刷新模拟数据按钮
        CV->>API: refreshMockData()
        API->>AX: POST /config/refresh
        AX->>EX: HTTP 请求
        EX->>DS: refreshMockData()
        DS->>ST: 注入新评论数据到 opinionComments
        DS->>ST: 更新 flowHeatmap 景区热度
        DS->>QD: recalculateWarnings(state)
        QD->>ST: 重新计算预警等级
        DS->>DS: refreshOverview() 重新计算首页指标和预警信息
        DS-->>EX: {refreshedAt, message: 模拟数据已刷新}
        EX-->>AX: JSON 响应
        AX-->>CV: 刷新完成
        CV-->>U: 提示模拟数据已刷新
    end

    U->>U: 返回驾驶舱首页查看数据变化
```
