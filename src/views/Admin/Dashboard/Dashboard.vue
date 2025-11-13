<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #409EFF;">
              <el-icon><Document /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">待审核报闸</div>
              <div class="card-value">8</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #67C23A;">
              <el-icon><Ship /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">在线船舶</div>
              <div class="card-value">15</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #E6A23C;">
              <el-icon><List /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">今日过闸</div>
              <div class="card-value">23</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #F56C6C;">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">待处理事件</div>
              <div class="card-value">3</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px;">
      <template #header>
        <span>管理员工作台</span>
      </template>
      <p>欢迎使用西江航运平台管理员端！</p>
      <p>您可以在这里审核报闸申请，管理船舶排班，查看系统统计数据。</p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 管理员工作台逻辑
</script>

<style scoped lang="scss">
.dashboard {
  .stats-card {
    margin-bottom: 20px;
  }
}
</style>