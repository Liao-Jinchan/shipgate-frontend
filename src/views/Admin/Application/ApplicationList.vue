<template>
  <div class="application-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>报闸审核</span>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-container">
        <el-form :model="filterForm" inline>
          <el-form-item label="状态筛选">
            <el-select v-model="filterForm.status" placeholder="全部状态" clearable>
              <el-option label="全部" value=""></el-option>
              <el-option label="待审核" value="PENDING"></el-option>
              <el-option label="已通过" value="APPROVED"></el-option>
              <el-option label="已驳回" value="REJECTED"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="getApplicationList">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="applicationList" v-loading="loading" style="width: 100%">
        <el-table-column prop="shipName" label="船舶" width="150"></el-table-column>
        <el-table-column prop="userName" label="船主" width="120"></el-table-column>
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
            <el-button type="primary" size="small" @click="handleView(scope.row)">详情</el-button>
            <el-button 
              v-if="scope.row.status === 'PENDING'" 
              type="success" 
              size="small" 
              @click="handleReview(scope.row, 'APPROVED')"
            >
              通过
            </el-button>
            <el-button 
              v-if="scope.row.status === 'PENDING'" 
              type="danger" 
              size="small" 
              @click="handleReview(scope.row, 'REJECTED')"
            >
              驳回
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

    <!-- 审核对话框 -->
    <el-dialog
      v-model="reviewDialogVisible"
      :title="`报闸申请审核 - ${currentApplication?.shipName}`"
      width="500px"
    >
      <div v-if="currentApplication">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="船主">{{ currentApplication.userName }}</el-descriptions-item>
          <el-descriptions-item label="预计到闸时间">
            {{ formatDate(currentApplication.estimatedArrivalTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="货物类型">{{ currentApplication.cargoType }}</el-descriptions-item>
          <el-descriptions-item label="货物描述">
            {{ currentApplication.cargoDescription }}
          </el-descriptions-item>
        </el-descriptions>

        <el-form v-if="reviewStatus === 'REJECTED'" :model="reviewForm" style="margin-top: 20px;">
          <el-form-item label="驳回原因">
            <el-input
              v-model="reviewForm.rejectReason"
              type="textarea"
              :rows="3"
              placeholder="请输入驳回原因"
              maxlength="200"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleReviewSubmit" 
          :loading="reviewLoading"
          :disabled="reviewStatus === 'REJECTED' && !reviewForm.rejectReason"
        >
          {{ reviewStatus === 'APPROVED' ? '通过审核' : '确认驳回' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { applicationApi } from '@/api/application'
import type { LockApplication } from '@/types/api'
import { formatDate } from '@/utils/common'
import StatusTag from '@/components/Common/StatusTag.vue'

const loading = ref(false)
const reviewDialogVisible = ref(false)
const reviewLoading = ref(false)

const applicationList = ref<LockApplication[]>([])
const currentApplication = ref<LockApplication | null>(null)
const reviewStatus = ref<'APPROVED' | 'REJECTED'>('APPROVED')

const filterForm = reactive({
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const reviewForm = reactive({
  rejectReason: ''
})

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
  } finally {
    loading.value = false
  }
}

// 查看详情
const handleView = (application: LockApplication) => {
  currentApplication.value = application
  // 可以打开详情对话框或跳转到详情页
  ElMessage.info(`查看申请详情: ${application.id}`)
}

// 审核操作
const handleReview = (application: LockApplication, status: 'APPROVED' | 'REJECTED') => {
  currentApplication.value = application
  reviewStatus.value = status
  reviewForm.rejectReason = ''
  reviewDialogVisible.value = true
}

// 提交审核
const handleReviewSubmit = async () => {
  if (!currentApplication.value) return

  if (reviewStatus.value === 'REJECTED' && !reviewForm.rejectReason) {
    ElMessage.warning('请输入驳回原因')
    return
  }

  reviewLoading.value = true
  try {
    const response = await applicationApi.reviewApplication(
      currentApplication.value.id,
      reviewStatus.value,
      reviewForm.rejectReason
    )

    if (response.code === 200) {
      ElMessage.success(reviewStatus.value === 'APPROVED' ? '审核通过' : '已驳回')
      reviewDialogVisible.value = false
      getApplicationList()
    } else {
      ElMessage.error(response.message || '审核操作失败')
    }
  } catch (error) {
    console.error('审核操作失败:', error)
    ElMessage.error('审核操作失败')
  } finally {
    reviewLoading.value = false
  }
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

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>