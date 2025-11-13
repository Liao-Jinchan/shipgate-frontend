<template>
  <div class="entrust-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>委托管理</span>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="待确认委托" name="pending">
          <el-table :data="pendingEntrusts" v-loading="loading">
            <el-table-column prop="cargoOwnerName" label="货主"></el-table-column>
            <el-table-column prop="cargoType" label="货物类型"></el-table-column>
            <el-table-column prop="weight" label="重量">
              <template #default="scope">
                {{ scope.row.weight }} 吨
              </template>
            </el-table-column>
            <el-table-column prop="startPort" label="起始港"></el-table-column>
            <el-table-column prop="destinationPort" label="目的港"></el-table-column>
            <el-table-column label="操作">
              <template #default="scope">
                <el-button type="primary" size="small" @click="acceptEntrust(scope.row)">接受</el-button>
                <el-button type="danger" size="small" @click="rejectEntrust(scope.row)">拒绝</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="进行中委托" name="active">
          <el-table :data="activeEntrusts" v-loading="loading">
            <el-table-column prop="cargoOwnerName" label="货主"></el-table-column>
            <el-table-column prop="cargoType" label="货物类型"></el-table-column>
            <el-table-column prop="weight" label="重量">
              <template #default="scope">
                {{ scope.row.weight }} 吨
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态">
              <template #default="scope">
                <StatusTag :status="scope.row.status" />
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="scope">
                <el-button type="primary" size="small" @click="updateStatus(scope.row)">更新状态</el-button>
                <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="已完成委托" name="completed">
          <el-table :data="completedEntrusts" v-loading="loading">
            <el-table-column prop="cargoOwnerName" label="货主"></el-table-column>
            <el-table-column prop="cargoType" label="货物类型"></el-table-column>
            <el-table-column prop="weight" label="重量">
              <template #default="scope">
                {{ scope.row.weight }} 吨
              </template>
            </el-table-column>
            <el-table-column prop="updateTime" label="完成时间">
              <template #default="scope">
                {{ formatDate(scope.row.updateTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="scope">
                <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { entrustApi } from '@/api/entrust'
import { useUserStore } from '@/store/modules/user'
import type { CargoEntrust } from '@/types/api'
import { formatDate } from '@/utils/common'
import StatusTag from '@/components/Common/StatusTag.vue'

const userStore = useUserStore()
const loading = ref(false)
const activeTab = ref('pending')
const entrustList = ref<CargoEntrust[]>([])

// 计算属性过滤不同状态的委托
const pendingEntrusts = computed(() => 
  entrustList.value.filter(item => item.status === 'PENDING')
)

const activeEntrusts = computed(() => 
  entrustList.value.filter(item => ['ACCEPTED', 'LOADING', 'TRANSPORTING'].includes(item.status))
)

const completedEntrusts = computed(() => 
  entrustList.value.filter(item => item.status === 'DELIVERED')
)

// 获取委托列表
const getEntrustList = async () => {
  loading.value = true
  try {
    const response = await entrustApi.getEntrustsByShip(userStore.userInfo?.id || 1)
    if (response.code === 200) {
      entrustList.value = response.data
    } else {
      ElMessage.error(response.message || '获取委托列表失败')
      // 模拟数据
      entrustList.value = [
        {
          id: 1,
          cargoOwnerId: 2,
          shipId: 1,
          cargoType: '普通货物',
          weight: 1000,
          packaging: '箱装',
          startPort: '梧州港',
          destinationPort: '广州港',
          status: 'PENDING',
          createTime: '2024-01-10T12:00:00',
          updateTime: '2024-01-10T12:00:00',
          shipName: '测试船舶1',
          cargoOwnerName: '货主李女士',
          userName: '船主张先生'
        },
        {
          id: 2,
          cargoOwnerId: 2,
          shipId: 1,
          cargoType: '危险品',
          weight: 500,
          packaging: '桶装',
          startPort: '梧州港',
          destinationPort: '深圳港',
          status: 'ACCEPTED',
          createTime: '2024-01-09T12:00:00',
          updateTime: '2024-01-09T12:00:00',
          shipName: '测试船舶1',
          cargoOwnerName: '货主李女士',
          userName: '船主张先生'
        }
      ]
    }
  } catch (error) {
    ElMessage.error('获取委托列表失败')
  } finally {
    loading.value = false
  }
}

// 查看详情
const viewDetail = async (entrust: CargoEntrust) => {
  try {
    const response = await entrustApi.getEntrustDetail(entrust.id)
    if (response.code === 200) {
      ElMessageBox.alert(`
        <div>
          <p><strong>委托编号：</strong>${response.data.id}</p>
          <p><strong>货物类型：</strong>${response.data.cargoType}</p>
          <p><strong>重量：</strong>${response.data.weight} 吨</p>
          <p><strong>起始港：</strong>${response.data.startPort}</p>
          <p><strong>目的港：</strong>${response.data.destinationPort}</p>
          <p><strong>状态：</strong>${getStatusText(response.data.status)}</p>
        </div>
      `, '委托详情', {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '关闭'
      })
    } else {
      ElMessage.error(response.message || '获取委托详情失败')
    }
  } catch (error) {
    console.error('获取委托详情失败:', error)
    ElMessage.error('获取委托详情失败')
  }
}

// 接受委托
const acceptEntrust = async (entrust: CargoEntrust) => {
  try {
    await ElMessageBox.confirm('确认接受该委托？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await entrustApi.acceptEntrust(entrust.id, userStore.userInfo?.id || 1)
    if (response.code === 200) {
      ElMessage.success('接受委托成功')
      getEntrustList()
    } else {
      ElMessage.error(response.message || '接受委托失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('接受委托失败')
    }
  }
}

// 拒绝委托 - 修复：使用正确的Element Plus API
const rejectEntrust = async (entrust: CargoEntrust) => {
  try {
    const result = await ElMessageBox.prompt('请输入拒绝原因', '拒绝委托', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: '请输入拒绝原因',
      inputValidator: (value: string) => {
        if (!value || value.trim() === '') {
          return '拒绝原因不能为空'
        }
        return true
      }
    })
    
    if (result.value) {
      const response = await entrustApi.rejectEntrust(entrust.id, result.value)
      if (response.code === 200) {
        ElMessage.success('拒绝委托成功')
        getEntrustList()
      } else {
        ElMessage.error(response.message || '拒绝委托失败')
      }
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('拒绝委托失败')
    }
  }
}

// 更新状态 - 修复：使用正确的Element Plus API
const updateStatus = async (entrust: CargoEntrust) => {
  try {
    const result = await ElMessageBox.prompt('请输入新的状态', '更新状态', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: 'PENDING/ACCEPTED/LOADING/TRANSPORTING/DELIVERED'
    })
    
    if (result.value && ['PENDING', 'ACCEPTED', 'LOADING', 'TRANSPORTING', 'DELIVERED'].includes(result.value)) {
      const response = await entrustApi.updateEntrustStatus(entrust.id, result.value)
      if (response.code === 200) {
        ElMessage.success('状态更新成功')
        getEntrustList()
      } else {
        ElMessage.error(response.message || '状态更新失败')
      }
    } else {
      ElMessage.error('请输入有效的状态')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败')
    }
  }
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
  }
}
</style>