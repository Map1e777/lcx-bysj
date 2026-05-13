<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <h1>重庆智慧文旅驾驶舱</h1>
        <p>面向管理决策的智慧文旅原型系统</p>
      </div>

      <el-tabs v-model="activeTab" class="login-tabs">
        <el-tab-pane label="登录" name="login">
          <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" @submit.prevent="handleLogin">
            <el-form-item prop="username">
              <el-input v-model="loginForm.username" placeholder="用户名" prefix-icon="User" size="large" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="loginForm.password" type="password" placeholder="密码" prefix-icon="Lock" size="large" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" style="width: 100%;" :loading="loading" @click="handleLogin">
                登 录
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="注册" name="register">
          <el-form ref="registerFormRef" :model="registerForm" :rules="registerRules" @submit.prevent="handleRegister">
            <el-form-item prop="username">
              <el-input v-model="registerForm.username" placeholder="用户名（至少2位）" prefix-icon="User" size="large" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="registerForm.password" type="password" placeholder="密码（至少6位）" prefix-icon="Lock" size="large" show-password />
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input v-model="registerForm.confirmPassword" type="password" placeholder="确认密码" prefix-icon="Lock" size="large" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" style="width: 100%;" :loading="loading" @click="handleRegister">
                注 册
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login, register } from '../api/auth'

const router = useRouter()
const activeTab = ref('login')
const loading = ref(false)

const loginFormRef = ref(null)
const registerFormRef = ref(null)

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({ username: '', password: '', confirmPassword: '' })

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const validateConfirm = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, message: '用户名至少2位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' }
  ]
}

const saveAuth = (data) => {
  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify({ username: data.username, role: data.role }))
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  const valid = await loginFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await login({ username: loginForm.username, password: loginForm.password })
    saveAuth(res.data.data)
    ElMessage.success('登录成功')
    router.push('/dashboard')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '登录失败')
  } finally {
    loading.value = false
  }
}

const handleRegister = async () => {
  if (!registerFormRef.value) return
  const valid = await registerFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await register({ username: registerForm.username, password: registerForm.password })
    saveAuth(res.data.data)
    ElMessage.success('注册成功，已自动登录')
    router.push('/dashboard')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e8eef5;
}

.login-card {
  width: 420px;
  padding: 40px 36px;
  border-radius: 24px;
  background: #e8eef5;
  border: none;
  box-shadow: 12px 12px 24px #c8ced5, -12px -12px 24px #ffffff;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0;
}

.login-header p {
  margin-top: 10px;
  font-size: 14px;
  color: #7a8ea0;
}

.login-tabs :deep(.el-tabs__item) {
  color: #7a8ea0;
  font-size: 15px;
}

.login-tabs :deep(.el-tabs__item.is-active) {
  color: #4a90d9;
}

.login-tabs :deep(.el-tabs__active-bar) {
  background-color: #4a90d9;
}

.login-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: #dce3ea;
}

.login-tabs :deep(.el-input__wrapper) {
  background: #e8eef5;
  border: none;
  box-shadow: inset 3px 3px 6px #c8ced5, inset -3px -3px 6px #ffffff;
}

.login-tabs :deep(.el-input__wrapper:hover),
.login-tabs :deep(.el-input__wrapper.is-focus) {
  box-shadow: inset 3px 3px 6px #bcc2c9, inset -3px -3px 6px #ffffff;
}

.login-tabs :deep(.el-input__inner) {
  color: #2c3e50;
}

.login-tabs :deep(.el-input__inner::placeholder) {
  color: #9aacba;
}

.login-tabs :deep(.el-input__prefix .el-icon) {
  color: #9aacba;
}
</style>
