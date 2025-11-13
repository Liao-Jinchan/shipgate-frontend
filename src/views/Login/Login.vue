<template>
  <div class="login-container">
    <div class="login-form">
      <h2>西江航运船闸报闸与货物状态跟踪平台</h2>
      <el-form :model="form" :rules="rules" ref="loginFormRef" size="large">
        <el-form-item prop="username">
          <el-input 
            v-model="form.username" 
            placeholder="用户名" 
            :prefix-icon="User" 
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="密码" 
            :prefix-icon="Lock" 
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item>
          <el-button 
            type="primary" 
            style="width: 100%" 
            :loading="loading" 
            @click="handleLogin"
            size="large"
          >
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
        <el-divider content-position="center">或</el-divider>
        <div class="register-link">
          <el-button type="text" @click="$router.push('/register')" style="width: 100%">
            立即注册
          </el-button>
        </div>
        <el-divider content-position="center">测试账号</el-divider>
        <div class="test-accounts">
          <p><strong>船主账号:</strong> shipowner1 / 123456</p>
          <p><strong>货主账号:</strong> cargoowner1 / 123456</p>
          <p><strong>管理员账号:</strong> admin1 / 123456</p>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/modules/user'
import { login } from '@/utils/auth'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = reactive<FormRules>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名长度至少3个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6个字符', trigger: 'blur' }
  ]
})

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    await loginFormRef.value.validate()
    loading.value = true

    const { user, token } = await login(form.username, form.password)
    
    userStore.setToken(token)
    userStore.setUserInfo(user)
    
    ElMessage.success('登录成功')
    
    // 根据角色跳转到对应页面
    if (user.role === 'shipowner') {
      router.push('/shipowner/dashboard')
    } else if (user.role === 'cargoowner') {
      router.push('/cargoowner/dashboard')
    } else if (user.role === 'admin') {
      router.push('/admin/dashboard')
    }
  } catch (error) {
    ElMessage.error((error as Error).message || '登录失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // 自动填充测试账号（开发环境）
  // 使用类型安全的检查方式
  const isDevelopment = import.meta.env.MODE === 'development'
  if (isDevelopment) {
    form.username = 'shipowner1'
    form.password = '123456'
  }
})
</script>

<style scoped lang="scss">
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .login-form {
    width: 420px;
    padding: 40px;
    background-color: #fff;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);

    h2 {
      text-align: center;
      margin-bottom: 30px;
      color: #333;
      font-weight: 600;
      font-size: 24px;
    }

    .register-link {
      margin-bottom: 20px;
    }

    .test-accounts {
      font-size: 12px;
      color: #666;
      line-height: 1.6;
      
      p {
        margin: 4px 0;
      }
    }
  }
}
</style>