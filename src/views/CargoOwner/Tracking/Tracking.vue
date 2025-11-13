<template>
  <div class="tracking">
    <el-card>
      <template #header>
        <span>货物跟踪</span>
      </template>

      <el-table :data="trackingList" v-loading="loading" style="width: 100%">
        <el-table-column prop="shipName" label="承运船舶" width="150"></el-table-column>
        <el-table-column prop="cargoType" label="货物类型" width="120"></el-table-column>
        <el-table-column prop="weight" label="重量" width="100">
          <template #default="scope">
            {{ scope.row.weight }} 吨
          </template>
        </el-table-column>
        <el-table-column prop="startPort" label="起始港"></el-table-column>
        <el-table-column prop="destinationPort" label="目的港"></el-table-column>
        <el-table-column prop="status" label="当前状态" width="120">
          <template #default="scope">
            <StatusTag :status="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="最后更新" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.updateTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewTracking(scope.row)">查看轨迹</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 跟踪详情对话框 -->
    <el-dialog
      v-model="trackingDetailVisible"
      :title="`货物跟踪 - ${currentTracking?.cargoType}`"
      width="700px"
    >
      <div v-if="currentTracking">
        <el-descriptions :column="2" border style="margin-bottom: 20px;">
          <el-descriptions-item label="承运船舶">{{ currentTracking.shipName }}</el-descriptions-item>
          <el-descriptions-item label="货物类型">{{ currentTracking.cargoType }}</el-descriptions-item>
          <el-descriptions-item label="重量">{{ currentTracking.weight }} 吨</el-descriptions-item>
          <el-descriptions-item label="包装方式">{{ currentTracking.packaging }}</el-descriptions-item>
          <el-descriptions-item label="起始港">{{ currentTracking.startPort }}</el-descriptions-item>
          <el-descriptions-item label="目的港">{{ currentTracking.destinationPort }}</el-descriptions-item>
        </el-descriptions>

        <el-card>
          <template #header>
            <span>运输轨迹</span>
          </template>
          <div v-loading="statusHistoryLoading">
            <el-timeline v-if="statusHistory.length > 0">
              <el-timeline-item
                v-for="(status, index) in statusHistory"
                :key="index"
                :timestamp="formatDate(status.updateTime)"
                :type="getTimelineType(status.status)"
                placement="top"
              >
                <el-card shadow="hover">
                  <div class="timeline-content">
                    <div class="status-info">
                      <strong>{{ getStatusText(status.status) }}</strong>
                      <el-tag :type="getStatusType(status.status)" size="small">
                        {{ getStatusText(status.status) }}
                      </el-tag>
                    </div>
                    <div v-if="status.description" class="status-description">
                      {{ status.description }}
                    </div>
                    <div class="operator-info">
                      操作人: {{ status.operatorName }}
                    </div>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
            <el-empty v-else description="暂无状态记录" />
          </div>
        </el-card>
      </div>

      <template #footer>
        <el-button @click="trackingDetailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { entrustApi, statusApi } from '@/api'
import { useUserStore } from '@/store/modules/user'
import type { CargoEntrust, StatusUpdate } from '@/types/api'
import { formatDate } from '@/utils/common'
import StatusTag from '@/components/Common/StatusTag.vue'

const userStore = useUserStore()
const loading = ref(false)
const trackingDetailVisible = ref(false)
const statusHistoryLoading = ref(false)

const trackingList = ref<CargoEntrust[]>([])
const currentTracking = ref<CargoEntrust | null>(null)
const statusHistory = ref<StatusUpdate[]>([])

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 获取跟踪列表
const getTrackingList = async () => {
  loading.value = true
  try {
    const response = await entrustApi.getEntrustsByOwner(userStore.userInfo?.id || 2)
    if (response.code === 200) {
      // 过滤出非待确认状态的委托
      trackingList.value = response.data.filter(item => item.status !== 'PENDING')
      pagination.total = trackingList.value.length
    } else {
      ElMessage.error(response.message || '获取跟踪列表失败')
    }
  } catch (error) {
    console.error('获取跟踪列表失败:', error)
    ElMessage.error('获取跟踪列表失败')
  } finally {
    loading.value = false
  }
}

// 查看跟踪详情
const handleViewTracking = async (entrust: CargoEntrust) => {
  currentTracking.value = entrust
  statusHistoryLoading.value = true
  
  try {
    const response = await statusApi.getStatusHistory(entrust.id)
    if (response.code === 200) {
      statusHistory.value = response.data
    } else {
      ElMessage.error(response.message || '获取状态历史失败')
      statusHistory.value = []
    }
  } catch (error) {
    console.error('获取状态历史失败:', error)
    statusHistory.value = []
  } finally {
    statusHistoryLoading.value = false
  }
  
  trackingDetailVisible.value = true
}

const getStatusType = (status: string) => {
  const map: any = {
    PENDING: 'warning',
    ACCEPTED: 'info',
    LOADING: 'primary',
    TRANSPORTING: 'success',
    DELIVERED: 'success'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: any = {
    PENDING: '待确认',
    ACCEPTED: '已接受',
    LOADING: '装货中',
    TRANSPORTING: '运输中',
    DELIVERED: '已完成'
  }
  return map[status] || status
}

const getTimelineType = (status: string) => {
  const map: any = {
    PENDING: 'warning',
    ACCEPTED: 'primary',
    LOADING: 'info',
    TRANSPORTING: 'success',
    DELIVERED: 'success'
  }
  return map[status] || 'primary'
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
}

// 当前页改变
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
}

onMounted(() => {
  getTrackingList()
})
</script>

<style scoped lang="scss">
.tracking {
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }

  .timeline-content {
    .status-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .status-description {
      color: #666;
      font-size: 14px;
      margin-bottom: 8px;
    }

    .operator-info {
      color: #999;
      font-size: 12px;
      text-align: right;
    }
  }
}
</style>