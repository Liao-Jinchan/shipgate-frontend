<template>
  <div class="application-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>报闸申请</span>
          <el-button type="primary" @click="handleCreate">新建申请</el-button>
        </div>
      </template>

      <!-- 搜索和筛选 -->
      <div class="filter-container">
        <el-form :model="filterForm" inline>
          <el-form-item label="状态筛选" style="min-width: 200px;">
            <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 150px;">
              <el-option label="全部状态" value=""></el-option>
              <el-option label="待审核" value="PENDING"></el-option>
              <el-option label="已通过" value="APPROVED"></el-option>
              <el-option label="已驳回" value="REJECTED"></el-option>
              <el-option label="已排班" value="SCHEDULED"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="getApplicationList">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 状态统计 -->
      <div class="status-stats">
        <el-tag 
          v-for="stat in statusStats" 
          :key="stat.status"
          :type="getStatusTagType(stat.status)"
          class="status-tag"
          :effect="filterForm.status === stat.status ? 'dark' : 'light'"
          @click="filterByStatus(stat.status)"
          style="cursor: pointer; margin-right: 10px;"
        >
          {{ stat.label }}: {{ stat.count }}
        </el-tag>
      </div>

      <el-table :data="applicationList" v-loading="loading" style="width: 100%">
        <el-table-column prop="shipName" label="船舶" width="150"></el-table-column>
        <el-table-column prop="estimatedArrivalTime" label="预计到闸时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.estimatedArrivalTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="cargoType" label="货物类型" width="120"></el-table-column>
        <el-table-column prop="cargoDescription" label="货物描述" show-overflow-tooltip></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <StatusTag :status="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button 
              v-if="scope.row.status === 'PENDING'" 
              type="warning" 
              size="small" 
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button 
              v-if="scope.row.status === 'PENDING'" 
              type="danger" 
              size="small" 
              @click="handleCancel(scope.row.id)"
            >
              取消
            </el-button>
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

    <!-- 申请详情对话框 -->
    <ApplicationDetail 
      v-model="detailVisible"
      :application-id="currentApplicationId"
      @refresh="getApplicationList"
    />

    <!-- 创建/编辑申请对话框 -->
    <ApplicationForm 
      v-model="formVisible"
      :application-data="currentApplication"
      :is-edit="isEdit"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { applicationApi } from '@/api/application'
import { useUserStore } from '@/store/modules/user'
import type { LockApplication } from '@/types/api'
import { formatDate } from '@/utils/common'
import StatusTag from '@/components/Common/StatusTag.vue'
import ApplicationDetail from './ApplicationDetail.vue'
import ApplicationForm from './ApplicationForm.vue'

const userStore = useUserStore()
const loading = ref(false)
const detailVisible = ref(false)
const formVisible = ref(false)
const isEdit = ref(false)

const applicationList = ref<LockApplication[]>([])
const currentApplicationId = ref(0)
const currentApplication = ref<LockApplication | null>(null)

const filterForm = reactive({
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 状态统计
const statusStats = computed(() => {
  const stats = [
    { status: '', label: '全部', count: applicationList.value.length },
    { status: 'PENDING', label: '待审核', count: applicationList.value.filter(app => app.status === 'PENDING').length },
    { status: 'APPROVED', label: '已通过', count: applicationList.value.filter(app => app.status === 'APPROVED').length },
    { status: 'REJECTED', label: '已驳回', count: applicationList.value.filter(app => app.status === 'REJECTED').length },
    { status: 'SCHEDULED', label: '已排班', count: applicationList.value.filter(app => app.status === 'SCHEDULED').length }
  ]
  return stats
})

const getStatusTagType = (status: string) => {
  const map: any = {
    '': 'info',
    'PENDING': 'warning',
    'APPROVED': 'success',
    'REJECTED': 'danger',
    'SCHEDULED': 'primary'
  }
  return map[status] || 'info'
}

const filterByStatus = (status: string) => {
  filterForm.status = status
  getApplicationList()
}

// 获取报闸申请列表
const getApplicationList = async () => {
  loading.value = true
  try {
    const response = await applicationApi.getAllApplications(filterForm.status)
    if (response.code === 200) {
      applicationList.value = response.data
      pagination.total = applicationList.value.length
    } else {
      ElMessage.error(response.message || '获取报闸申请列表失败')
    }
  } catch (error) {
    console.error('获取报闸申请列表失败:', error)
    ElMessage.error('获取报闸申请列表失败')
    // 如果API调用失败，使用模拟数据作为fallback
    applicationList.value = [
      {
        id: 1,
        shipId: 1,
        estimatedArrivalTime: '2024-01-20T14:00:00',
        cargoType: '农产品',
        cargoDescription: '六堡茶100箱，每箱20kg',
        status: 'PENDING',
        rejectReason: '',
        createTime: '2024-01-15T09:30:00',
        updateTime: '2024-01-15T09:30:00',
        shipName: '粤广州货1234',
        userName: '张船长',
        userId: 1
      },
      {
        id: 3,
        shipId: 1,
        estimatedArrivalTime: '2024-01-22T16:00:00',
        cargoType: '工业原料',
        cargoDescription: '陶瓷土80吨，袋装',
        status: 'PENDING',
        rejectReason: '',
        createTime: '2024-01-17T11:45:00',
        updateTime: '2024-01-17T11:45:00',
        shipName: '粤广州货1234',
        userName: '张船长',
        userId: 1
      }
    ]
    pagination.total = applicationList.value.length
  } finally {
    loading.value = false
  }
}

// 查看申请详情
const handleView = (application: LockApplication) => {
  currentApplicationId.value = application.id
  detailVisible.value = true
}

// 创建申请
const handleCreate = () => {
  isEdit.value = false
  currentApplication.value = null
  formVisible.value = true
}

// 编辑申请
const handleEdit = (application: LockApplication) => {
  isEdit.value = true
  currentApplication.value = application
  formVisible.value = true
}

// 取消申请
const handleCancel = async (applicationId: number) => {
  try {
    await ElMessageBox.confirm('确认取消该报闸申请？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await applicationApi.cancelApplication(applicationId)
    if (response.code === 200) {
      ElMessage.success('取消成功')
      getApplicationList()
    } else {
      ElMessage.error(response.message || '取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消申请失败:', error)
      ElMessage.error('取消失败')
    }
  }
}

// 表单提交成功
const handleFormSuccess = () => {
  formVisible.value = false
  getApplicationList()
}

// 重置筛选
const handleReset = () => {
  filterForm.status = ''
  getApplicationList()
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  getApplicationList()
}

// 当前页改变
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  getApplicationList()
}

onMounted(() => {
  getApplicationList()
})
</script>

<style scoped lang="scss">
.application-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .filter-container {
    margin-bottom: 20px;
    padding: 20px;
    background-color: #f8f9fa;
    border-radius: 4px;
  }

  .status-stats {
    margin-bottom: 20px;
    padding: 15px;
    background-color: #f8f9fa;
    border-radius: 4px;
    
    .status-tag {
      margin-bottom: 5px;
    }
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>