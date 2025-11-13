<template>
  <el-container class="layout-container">
    <el-header>
      <div class="header-left">
        <h2>西江航运平台 - 货主端</h2>
      </div>
      <div class="header-right">
        <el-dropdown @command="handleCommand">
          <span class="el-dropdown-link">
            {{ userStore.userInfo?.realName }}<el-icon class="el-icon--right"><arrow-down /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile" :icon="User">个人中心</el-dropdown-item>
              <el-dropdown-item command="logout" :icon="SwitchButton">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-container>
      <el-aside width="200px">
        <el-menu
          :default-active="$route.path"
          router
          class="el-menu-vertical-demo"
          background-color="#545c64"
          text-color="#fff"
          active-text-color="#ffd04b"
        >
          <el-menu-item index="/cargoowner/dashboard">
            <el-icon><Odometer /></el-icon>
            <span>工作台</span>
          </el-menu-item>
          <el-menu-item index="/cargoowner/ship-search">
            <el-icon><Search /></el-icon>
            <span>船舶查询</span>
          </el-menu-item>
          <el-menu-item index="/cargoowner/entrusts">
            <el-icon><List /></el-icon>
            <span>我的委托</span>
          </el-menu-item>
          <el-menu-item index="/cargoowner/tracking">
            <el-icon><Location /></el-icon>
            <span>货物跟踪</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { ElMessageBox } from 'element-plus'
import { User, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const handleCommand = (command: string) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确认退出登录？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
    })
  } else if (command === 'profile') {
    // 跳转到个人中心
    router.push('/profile')
  }
}
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;

  .el-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #67C23A;
    color: #fff;

    .header-left h2 {
      margin: 0;
    }

    .header-right {
      .el-dropdown-link {
        color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        
        .el-icon--right {
          margin-left: 5px;
        }
      }
    }
  }

  .el-aside {
    background-color: #545c64;
  }

  .el-main {
    padding: 20px;
    background-color: #f5f5f5;
  }
}
</style>