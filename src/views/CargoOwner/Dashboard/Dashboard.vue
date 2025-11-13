<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #409EFF;">
              <el-icon><List /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">进行中委托</div>
              <div class="card-value">3</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #67C23A;">
              <el-icon><Check /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">已完成委托</div>
              <div class="card-value">12</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #E6A23C;">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">待确认委托</div>
              <div class="card-value">2</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #F56C6C;">
              <el-icon><ChatDotRound /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">未读消息</div>
              <div class="card-value">5</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px;">
      <template #header>
        <span>货主工作台</span>
      </template>
      <p>欢迎使用西江航运平台货主端！</p>
      <p>您可以在这里管理您的货物委托，跟踪货物状态，查询可用船舶。</p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 货主工作台逻辑
</script>

<style scoped lang="scss">
.dashboard {
  .stats-card {
    margin-bottom: 20px;
  }
}
</style>