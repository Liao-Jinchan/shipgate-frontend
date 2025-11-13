<template>
  <div class="schedule-list">
    <el-card>
      <template #header>
        <span>排班管理</span>
      </template>

      <el-table :data="scheduleList" v-loading="loading">
        <el-table-column prop="shipName" label="船舶"></el-table-column>
        <el-table-column prop="userName" label="船主"></el-table-column>
        <el-table-column prop="estimatedArrivalTime" label="预计到闸时间"></el-table-column>
        <el-table-column prop="cargoType" label="货物类型"></el-table-column>
        <el-table-column prop="scheduleTime" label="排班时间"></el-table-column>
        <el-table-column prop="lockChamber" label="闸室"></el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button type="primary" size="small" @click="editSchedule(scope.row)">调整</el-button>
            <el-button type="danger" size="small" @click="cancelSchedule(scope.row)">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface Schedule {
  id: number
  shipName: string
  userName: string
  estimatedArrivalTime: string
  cargoType: string
  scheduleTime: string
  lockChamber: string
}

const loading = ref(false)
const scheduleList = ref<Schedule[]>([])

// 获取排班列表
const getScheduleList = async () => {
  loading.value = true
  try {
    // 模拟数据
    scheduleList.value = [
      {
        id: 1,
        shipName: '测试船舶1',
        userName: '船主张先生',
        estimatedArrivalTime: '2024-01-15 14:00:00',
        cargoType: '普通货物',
        scheduleTime: '2024-01-15 15:00:00',
        lockChamber: '1号闸室'
      },
      {
        id: 2,
        shipName: '测试船舶2',
        userName: '船主王先生',
        estimatedArrivalTime: '2024-01-16 10:00:00',
        cargoType: '危险品',
        scheduleTime: '2024-01-16 11:00:00',
        lockChamber: '2号闸室'
      }
    ]
  } catch (error) {
    ElMessage.error('获取排班列表失败')
  } finally {
    loading.value = false
  }
}

const editSchedule = (schedule: Schedule) => {
  ElMessage.info('调整排班：' + schedule.id)
}

const cancelSchedule = async (schedule: Schedule) => {
  try {
    await ElMessageBox.confirm('确认取消该排班？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    ElMessage.success('取消排班成功')
    getScheduleList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消排班失败')
    }
  }
}

onMounted(() => {
  getScheduleList()
})
</script>

<style scoped lang="scss">
.schedule-list {
  // 排班管理样式
}
</style>