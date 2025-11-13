<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #409EFF;">
              <el-icon><Ship /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">我的船舶</div>
              <div class="card-value">{{ stats.shipCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #67C23A;">
              <el-icon><Document /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">待审核报闸</div>
              <div class="card-value">{{ stats.pendingApplicationCount }}</div>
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
              <div class="card-title">待确认委托</div>
              <div class="card-value">{{ stats.pendingEntrustCount }}</div>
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
              <div class="card-value">{{ stats.unreadMessageCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>报闸申请状态</span>
          </template>
          <div id="applicationChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>货物运输状态</span>
          </template>
          <div id="cargoChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import service from '@/utils/axios'
import type { Result } from '@/types/api'

interface DashboardStats {
  shipCount: number
  pendingApplicationCount: number
  pendingEntrustCount: number
  unreadMessageCount: number
  todayLockCount: number
  pendingEventCount: number
  completedEntrustCount: number
  charts: {
    applicationStatus: Record<string, number>
    cargoStatus: Record<string, number>
  }
}

const stats = ref({
  shipCount: 0,
  pendingApplicationCount: 0,
  pendingEntrustCount: 0,
  unreadMessageCount: 0
})

let applicationChart: echarts.ECharts | null = null
let cargoChart: echarts.ECharts | null = null

// 获取统计数据
const getDashboardStats = async () => {
  try {
    // 修复：使用类型断言或类型保护
    const response = await service.get('/stats/dashboard') as Result<DashboardStats>
    
    if (response.code === 200) {
      stats.value = {
        shipCount: response.data.shipCount,
        pendingApplicationCount: response.data.pendingApplicationCount,
        pendingEntrustCount: response.data.pendingEntrustCount,
        unreadMessageCount: response.data.unreadMessageCount
      }
      initCharts(response.data.charts)
    } else {
      // 如果API返回错误，使用默认数据
      initDefaultCharts()
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    // 使用默认数据
    initDefaultCharts()
  }
}

const initCharts = (chartsData: DashboardStats['charts']) => {
  initApplicationChart(chartsData.applicationStatus)
  initCargoChart(chartsData.cargoStatus)
}

const initDefaultCharts = () => {
  // 默认数据
  const defaultCharts = {
    applicationStatus: {
      PENDING: 8,
      APPROVED: 15,
      REJECTED: 2,
      SCHEDULED: 10
    },
    cargoStatus: {
      PENDING: 12,
      ACCEPTED: 8,
      LOADING: 5,
      TRANSPORTING: 15,
      DELIVERED: 45
    }
  }
  initCharts(defaultCharts)
}

const initApplicationChart = (data: Record<string, number>) => {
  const chartDom = document.getElementById('applicationChart')
  if (!chartDom) return
  
  applicationChart = echarts.init(chartDom)
  applicationChart.setOption({
    title: {
      text: '报闸申请状态分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '报闸申请',
        type: 'pie',
        radius: '50%',
        data: [
          { value: data.PENDING || 8, name: '待审核' },
          { value: data.APPROVED || 15, name: '已通过' },
          { value: data.REJECTED || 2, name: '已驳回' },
          { value: data.SCHEDULED || 10, name: '已排班' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  })
}

const initCargoChart = (data: Record<string, number>) => {
  const chartDom = document.getElementById('cargoChart')
  if (!chartDom) return
  
  cargoChart = echarts.init(chartDom)
  cargoChart.setOption({
    title: {
      text: '货物运输状态分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['待确认', '已接受', '装货中', '运输中', '已完成']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [
          data.PENDING || 12,
          data.ACCEPTED || 8,
          data.LOADING || 5,
          data.TRANSPORTING || 15,
          data.DELIVERED || 45
        ],
        type: 'bar',
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  })
}

onMounted(() => {
  getDashboardStats()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  applicationChart?.dispose()
  cargoChart?.dispose()
})

const handleResize = () => {
  applicationChart?.resize()
  cargoChart?.resize()
}
</script>

<style scoped lang="scss">
.dashboard {
  .stats-card {
    margin-bottom: 20px;
  }
}
</style>