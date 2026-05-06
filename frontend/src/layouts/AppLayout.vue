<template>
  <div style="min-height: 100vh; display: flex;">
    <aside
      style="
        width: 250px;
        border-right: 1px solid rgba(112, 198, 255, 0.14);
        background: linear-gradient(180deg, rgba(7, 21, 37, 0.95), rgba(4, 12, 22, 0.98));
        padding: 24px 16px;
      "
    >
      <div style="padding: 6px 10px 20px;">
        <div style="font-size: 20px; font-weight: 700;">重庆智慧文旅驾驶舱</div>
        <div class="muted-text" style="margin-top: 8px; font-size: 13px;">
          一舱三端 · 数据驱动决策
        </div>
      </div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="transparent"
        text-color="#9cc3e4"
        active-text-color="#ffffff"
      >
        <el-menu-item index="/dashboard">驾驶舱总览</el-menu-item>
        <el-menu-item index="/flow">文旅客流分析</el-menu-item>
        <el-menu-item index="/industry">文旅产业监测</el-menu-item>
        <el-menu-item index="/opinion">文旅舆情分析</el-menu-item>
        <el-menu-item index="/warning">预警中心</el-menu-item>
        <el-menu-item index="/config">系统配置</el-menu-item>
      </el-menu>
    </aside>

    <main style="flex: 1; padding: 22px; overflow-y: auto;">
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>
