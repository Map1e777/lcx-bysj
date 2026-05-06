# 重庆智慧文旅驾驶舱

基于 PRD 搭建的前后端分离原型项目：

- 前端：`Vue 3 + Vite + Element Plus + ECharts`
- 后端：`Node.js + Express`

## 目录结构

```text
frontend/    前端项目
backend/     后端接口与模拟数据
```

## 启动方式

### 1. 安装依赖

```bash
cd /Users/tal/Documents/mine/lcx/backend && npm install
cd /Users/tal/Documents/mine/lcx/frontend && npm install
```

### 2. 启动后端

```bash
cd /Users/tal/Documents/mine/lcx/backend && npm run dev
```

默认监听：`http://localhost:3000`

### 真实 MySQL 接入

1. 复制配置模板：

```bash
cd /Users/tal/Documents/mine/lcx/backend
cp .env.example .env
```

2. 根据你的 MySQL 环境修改 `.env` 中的 `DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER`、`DB_PASSWORD`，并确保：

```text
DATA_SOURCE=mysql
```

3. 执行初始化脚本：

```bash
mysql -u root -p < /Users/tal/Documents/mine/lcx/backend/sql/init_mysql.sql
```

4. 再启动后端，接口就会改为从真实 MySQL 读取数据。

### 3. 启动前端

```bash
cd /Users/tal/Documents/mine/lcx/frontend && npm run dev
```

默认访问：`http://localhost:5173`

## 功能范围

- 驾驶舱首页
- 文旅客流分析
- 文旅产业监测
- 文旅舆情分析
- 预警中心基础接口

## 说明

- 当前数据均为原型演示用模拟数据。
- 前端已通过 Vite 代理将 `/api` 请求转发到后端 `3000` 端口。
- 依赖版本选择了兼容性更稳妥的区间，便于在较旧 Node 环境中启动。
