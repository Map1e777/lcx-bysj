<template>
  <div style="height: 100vh; display: flex; overflow: hidden;">
    <aside class="app-sidebar">
      <div class="sidebar-brand">
        <div class="brand-title">重庆智慧文旅驾驶舱</div>
        <div class="brand-subtitle">一舱三端 · 数据驱动决策</div>
      </div>

      <el-menu
        :default-active="$route.path"
        router
        background-color="transparent"
        text-color="#5a6d80"
        active-text-color="#4a90d9"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Monitor /></el-icon>
          <span>驾驶舱总览</span>
        </el-menu-item>

        <div class="nav-group-label">专题分析</div>
        <el-menu-item index="/flow">
          <el-icon><TrendCharts /></el-icon>
          <span>文旅客流分析</span>
        </el-menu-item>
        <el-menu-item index="/industry">
          <el-icon><OfficeBuilding /></el-icon>
          <span>文旅产业监测</span>
        </el-menu-item>
        <el-menu-item index="/opinion">
          <el-icon><ChatDotRound /></el-icon>
          <span>文旅舆情分析</span>
        </el-menu-item>

        <div class="nav-group-label">运维管理</div>
        <el-menu-item index="/warning">
          <el-icon><Bell /></el-icon>
          <span>预警中心</span>
          <span v-if="warningCount > 0" class="nav-badge">{{ warningCount }}</span>
        </el-menu-item>
        <el-menu-item index="/config">
          <el-icon><Setting /></el-icon>
          <span>系统配置</span>
        </el-menu-item>
      </el-menu>

      <div class="sidebar-footer">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 14px; color: #2c3e50;">{{ currentUser.username }}</div>
            <div class="muted-text" style="font-size: 12px; margin-top: 2px;">{{ currentUser.role === 'admin' ? '系统管理员' : '操作员' }}</div>
          </div>
          <el-button size="small" round @click="handleLogout">退出</el-button>
        </div>
      </div>
    </aside>

    <main style="flex: 1; padding: 22px; overflow-y: auto; height: 100vh;">
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Monitor, TrendCharts, OfficeBuilding, ChatDotRound, Bell, Setting } from '@element-plus/icons-vue'
import { getWarnings } from '../api/dashboard'

const router = useRouter()
const warningCount = ref(0)

const currentUser = computed(() => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    return {}
  }
})

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}

onMounted(async () => {
  try {
    const res = await getWarnings({ range: 'today', region: 'all' })
    const list = res.data.data || []
    warningCount.value = list.filter(w => w.level === 'high' || w.level === 'medium').length
  } catch {
    warningCount.value = 0
  }
})
</script>

<style scoped>
.app-sidebar {
  width: 250px;
  height: 100vh;
  background: #e8eef5;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 12px #c8ced5;
  overflow-y: auto;
  flex-shrink: 0;
}

.sidebar-brand {
  padding: 6px 10px 20px;
}

.brand-title {
  font-size: 20px;
  font-weight: 700;
  color: #2c3e50;
}

.brand-subtitle {
  margin-top: 8px;
  font-size: 13px;
  color: #7a8ea0;
}

.nav-group-label {
  padding: 18px 20px 6px;
  font-size: 11px;
  font-weight: 600;
  color: #7a8ea0;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.nav-badge {
  margin-left: auto;
  background: #e05555;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  text-align: center;
  border-radius: 9px;
  padding: 0 5px;
}

.sidebar-footer {
  margin-top: auto;
  padding: 16px 10px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.sidebar-footer :deep(.el-button) {
  background: #e8eef5;
  border: none;
  box-shadow: 3px 3px 6px #c8ced5, -3px -3px 6px #ffffff;
  color: #5a6d80;
  font-weight: 500;
}

.sidebar-footer :deep(.el-button:hover) {
  color: #e05555;
  box-shadow: inset 2px 2px 4px #c8ced5, inset -2px -2px 4px #ffffff;
}
</style>
