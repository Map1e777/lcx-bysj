import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '../layouts/AppLayout.vue'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import FlowView from '../views/FlowView.vue'
import IndustryView from '../views/IndustryView.vue'
import OpinionView from '../views/OpinionView.vue'
import WarningView from '../views/WarningView.vue'
import ConfigView from '../views/ConfigView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { title: '登录', public: true }
  },
  {
    path: '/',
    component: AppLayout,
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'dashboard',
        component: DashboardView,
        meta: { title: '驾驶舱总览' }
      },
      {
        path: '/flow',
        name: 'flow',
        component: FlowView,
        meta: { title: '文旅客流分析' }
      },
      {
        path: '/industry',
        name: 'industry',
        component: IndustryView,
        meta: { title: '文旅产业监测' }
      },
      {
        path: '/opinion',
        name: 'opinion',
        component: OpinionView,
        meta: { title: '文旅舆情分析' }
      },
      {
        path: '/warning',
        name: 'warning',
        component: WarningView,
        meta: { title: '预警中心' }
      },
      {
        path: '/config',
        name: 'config',
        component: ConfigView,
        meta: { title: '系统配置' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.public) {
    next()
    return
  }
  const token = localStorage.getItem('token')
  if (!token) {
    next('/login')
  } else {
    next()
  }
})

export default router
