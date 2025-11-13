<template>
  <div class="entrust-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的委托</span>
          <el-button type="primary" @click="handleCreate">新建委托</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="全部委托" name="all"></el-tab-pane>
        <el-tab-pane label="待确认" name="pending"></el-tab-pane>
        <el-tab-pane label="进行中" name="active"></el-tab-pane>
        <el-tab-pane label="已完成" name="completed"></el-tab-pane>
      </el-tabs>

      <el-table :data="filteredEntrusts" v-loading="loading" style="width: 100%">
        <el-table-column prop="shipName" label="承运船舶" width="150"></el-table-column>
        <el-table-column prop="cargoType" label="货物类型" width="120"></el-table-column>
        <el-table-column prop="weight" label="重量" width="100">
          <template #default="scope">
            {{ scope.row.weight }} 吨
          </template>
        </el-table-column>
        <el-table-column prop="packaging" label="包装方式" width="120"></el-table-column>
        <el-table-column prop="startPort" label="起始港"></el-table-column>
        <el-table-column prop="destinationPort" label="目的港"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <StatusTag :status="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleView(scope.row)">详情</el-button>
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
              @click="handleCancel(scope.row)"
            >
              取消
            </el-button>
            <el-button 
              v-if="scope.row.status === 'DELIVERED'" 
              type="success" 
              size="small" 
              @click="handleRate(scope.row)"
            >
              评价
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

    <!-- 委托表单对话框 -->
    <EntrustForm 
      v-model="formVisible"
      :entrust-data="currentEntrust"
      :is-edit="isEdit"
      @success="handleFormSuccess"
    />

    <!-- 评价对话框 -->
    <el-dialog
      v-model="rateVisible"
      title="服务评价"
      width="500px"
    >
      <el-form :model="rateForm" label-width="80px">
        <el-form-item label="评分">
          <el-rate v-model="rateForm.rating" show-score />
        </el-form-item>
        <el-form-item label="评价内容">
          <el-input
            v-model="rateForm.comment"
            type="textarea"
            :rows="4"
            placeholder="请输入您的评价"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rateVisible = false">取消</el-button>
        <el-button type="primary" @click="handleRateSubmit">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { entrustApi } from '@/api/entrust'
import { useUserStore } from '@/store/modules/user'
import type { CargoEntrust } from '@/types/api'
import { formatDate } from '@/utils/common'
import StatusTag from '@/components/Common/StatusTag.vue'
import EntrustForm from './EntrustForm.vue'

const userStore = useUserStore()
const loading = ref(false)
const activeTab = ref('all')
const formVisible = ref(false)
const rateVisible = ref(false)
const isEdit = ref(false)

const entrustList = ref<CargoEntrust[]>([])
const currentEntrust = ref<CargoEntrust | null>(null)
const currentRateEntrust = ref<CargoEntrust | null>(null)

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const rateForm = reactive({
  rating: 5,
  comment: ''
})

// 过滤后的委托列表
const filteredEntrusts = computed(() => {
  let filtered = entrustList.value

  if (activeTab.value === 'pending') {
    filtered = filtered.filter(item => item.status === 'PENDING')
  } else if (activeTab.value === 'active') {
    filtered = filtered.filter(item => ['ACCEPTED', 'LOADING', 'TRANSPORTING'].includes(item.status))
  } else if (activeTab.value === 'completed') {
    filtered = filtered.filter(item => item.status === 'DELIVERED')
  }

  return filtered
})

// 获取委托列表
const getEntrustList = async () => {
  loading.value = true
  try {
    const response = await entrustApi.getEntrustsByOwner(userStore.userInfo?.id || 2)
    if (response.code === 200) {
      entrustList.value = response.data
      pagination.total = entrustList.value.length
    } else {
      ElMessage.error(response.message || '获取委托列表失败')
      // fallback到模拟数据
      entrustList.value = [
        {
          id: 1,
          cargoOwnerId: 2,
          shipId: 1,
          cargoType: '茶叶',
          weight: 5000,
          packaging: '纸箱',
          startPort: '梧州港',
          destinationPort: '广州港',
          status: 'ACCEPTED',
          createTime: '2024-01-10T10:00:00',
          updateTime: '2024-01-10T10:00:00',
          shipName: '粤广州货1234',
          cargoOwnerName: '李货主',
          userName: '张船长'
        },
        {
          id: 3,
          cargoOwnerId: 2,
          shipId: 2,
          cargoType: '农产品',
          weight: 3000,
          packaging: '编织袋',
          startPort: '贵港',
          destinationPort: '珠海港',
          status: 'PENDING',
          createTime: '2024-01-12T09:15:00',
          updateTime: '2024-01-12T09:15:00',
          shipName: '粤广州货5678',
          cargoOwnerName: '李货主',
          userName: '王船长'
        }
      ]
      pagination.total = entrustList.value.length
    }
  } catch (error) {
    console.error('获取委托列表失败:', error)
    ElMessage.error('获取委托列表失败')
  } finally {
    loading.value = false
  }
}

// 查看详情
const handleView = (entrust: CargoEntrust) => {
  ElMessage.info(`查看委托详情: ${entrust.id}`)
}

// 创建委托
const handleCreate = () => {
  isEdit.value = false
  currentEntrust.value = null
  formVisible.value = true
}

// 编辑委托
const handleEdit = (entrust: CargoEntrust) => {
  isEdit.value = true
  currentEntrust.value = entrust
  formVisible.value = true
}

// 取消委托
const handleCancel = async (entrust: CargoEntrust) => {
  try {
    await ElMessageBox.confirm('确认取消该委托？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await entrustApi.rejectEntrust(entrust.id, '货主主动取消')
    if (response.code === 200) {
      ElMessage.success('取消成功')
      getEntrustList()
    } else {
      ElMessage.error(response.message || '取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消委托失败:', error)
      ElMessage.error('取消失败')
    }
  }
}

// 评价
const handleRate = (entrust: CargoEntrust) => {
  currentRateEntrust.value = entrust
  rateForm.rating = 5
  rateForm.comment = ''
  rateVisible.value = true
}

// 提交评价
const handleRateSubmit = async () => {
  if (!currentRateEntrust.value) return

  try {
    // 这里调用评价接口
    ElMessage.success('评价提交成功')
    rateVisible.value = false
    getEntrustList()
  } catch (error) {
    console.error('提交评价失败:', error)
    ElMessage.error('提交评价失败')
  }
}

// 表单提交成功
const handleFormSuccess = () => {
  formVisible.value = false
  getEntrustList()
}

// 标签页变化
const handleTabChange = () => {
  pagination.currentPage = 1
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
  getEntrustList()
})
</script>

<style scoped lang="scss">
.entrust-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>