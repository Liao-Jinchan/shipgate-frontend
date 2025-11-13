<template>
  <div class="profile">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>个人中心</span>
        </div>
      </template>
      
      <el-form :model="userForm" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" disabled></el-input>
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="userForm.realName"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userForm.phone" maxlength="11"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="loading">保存</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 修改密码 -->
      <el-divider content-position="left">修改密码</el-divider>
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password></el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleChangePassword" :loading="passwordLoading">修改密码</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useUserStore } from '@/store/modules/user'
import type { User } from '@/types/api'

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()
const loading = ref(false)
const passwordLoading = ref(false)

// 修复：创建兼容User类型的表单数据
const userForm = reactive({
  id: 0,
  username: '',
  realName: '',
  phone: '',
  email: '',
  role: '',
  createTime: '',
  updateTime: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const rules: FormRules = {
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6个字符', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

onMounted(() => {
  if (userStore.userInfo) {
    // 修复：确保所有User类型的属性都被正确赋值
    Object.assign(userForm, {
      id: userStore.userInfo.id || 0,
      username: userStore.userInfo.username || '',
      realName: userStore.userInfo.realName || '',
      phone: userStore.userInfo.phone || '',
      email: userStore.userInfo.email || '',
      role: userStore.userInfo.role || '',
      createTime: userStore.userInfo.createTime || '',
      updateTime: userStore.userInfo.updateTime || ''
    })
  }
})

// 保存个人信息
const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true

    // 模拟API调用
    setTimeout(() => {
      // 修复：创建完整的User对象
      const updatedUser: User = {
        id: userForm.id,
        username: userForm.username,
        realName: userForm.realName,
        phone: userForm.phone,
        email: userForm.email,
        role: userForm.role as any,
        createTime: userForm.createTime,
        updateTime: userForm.updateTime
      }
      
      userStore.setUserInfo(updatedUser)
      ElMessage.success('保存成功')
      loading.value = false
    }, 1000)
    
  } catch (error) {
    loading.value = false
    ElMessage.error('保存失败，请检查表单')
  }
}

// 重置表单
const handleReset = () => {
  if (userStore.userInfo) {
    Object.assign(userForm, {
      id: userStore.userInfo.id || 0,
      username: userStore.userInfo.username || '',
      realName: userStore.userInfo.realName || '',
      phone: userStore.userInfo.phone || '',
      email: userStore.userInfo.email || '',
      role: userStore.userInfo.role || '',
      createTime: userStore.userInfo.createTime || '',
      updateTime: userStore.userInfo.updateTime || ''
    })
  }
  formRef.value?.clearValidate()
}

// 修改密码
const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    passwordLoading.value = true

    // 模拟API调用
    setTimeout(() => {
      ElMessage.success('密码修改成功')
      passwordFormRef.value?.resetFields()
      passwordLoading.value = false
    }, 1000)
    
  } catch (error) {
    passwordLoading.value = false
    ElMessage.error('密码修改失败')
  }
}
</script>

<style scoped lang="scss">
.profile {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .el-divider {
    margin: 30px 0;
  }
}
</style>