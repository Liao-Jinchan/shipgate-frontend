<template>
  <div class="ship-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>船舶管理</span>
          <el-button type="primary" @click="handleAdd">新增船舶</el-button>
        </div>
      </template>

      <el-table :data="shipList" v-loading="loading" style="width: 100%">
        <el-table-column prop="shipName" label="船名" width="180"></el-table-column>
        <el-table-column prop="tonnage" label="吨位" width="120">
          <template #default="scope">
            {{ scope.row.tonnage }} 吨
          </template>
        </el-table-column>
        <el-table-column prop="draft" label="吃水" width="120">
          <template #default="scope">
            {{ scope.row.draft }} 米
          </template>
        </el-table-column>
        <el-table-column prop="homePort" label="船籍港"></el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑船舶对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑船舶' : '新增船舶'" 
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="shipForm" 
        :rules="rules" 
        ref="formRef" 
        label-width="100px"
        @submit.prevent
      >
        <el-form-item label="船名" prop="shipName">
          <el-input 
            v-model="shipForm.shipName" 
            placeholder="请输入船名"
            maxlength="50"
            show-word-limit
          ></el-input>
        </el-form-item>
        <el-form-item label="吨位" prop="tonnage">
          <el-input-number
            v-model="shipForm.tonnage"
            :min="0"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          >
            <template #append>吨</template>
          </el-input-number>
        </el-form-item>
        <el-form-item label="吃水" prop="draft">
          <el-input-number
            v-model="shipForm.draft"
            :min="0"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          >
            <template #append>米</template>
          </el-input-number>
        </el-form-item>
        <el-form-item label="船籍港" prop="homePort">
          <el-input 
            v-model="shipForm.homePort" 
            placeholder="请输入船籍港"
            maxlength="100"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { shipApi } from '@/api/ship'
import { useUserStore } from '@/store/modules/user'
import type { Ship, CreateShipRequest, UpdateShipRequest } from '@/types/api'
import { formatDate } from '@/utils/common'

const userStore = useUserStore()
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const shipList = ref<Ship[]>([])
const shipForm = reactive({
  id: 0,
  shipName: '',
  tonnage: 0,
  draft: 0,
  homePort: ''
})

const rules: FormRules = {
  shipName: [
    { required: true, message: '请输入船名', trigger: 'blur' },
    { min: 2, max: 50, message: '船名长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  tonnage: [
    { required: true, message: '请输入吨位', trigger: 'blur' },
    { type: 'number', min: 0, message: '吨位必须大于0', trigger: 'blur' }
  ],
  draft: [
    { required: true, message: '请输入吃水深度', trigger: 'blur' },
    { type: 'number', min: 0, message: '吃水深度必须大于0', trigger: 'blur' }
  ],
  homePort: [
    { required: true, message: '请输入船籍港', trigger: 'blur' },
    { min: 2, max: 100, message: '船籍港长度在 2 到 100 个字符', trigger: 'blur' }
  ]
}

// 获取船舶列表
const getShipList = async () => {
  loading.value = true
  try {
    const response = await shipApi.getShipList(userStore.userInfo?.id || 1)
    if (response.code === 200) {
      shipList.value = response.data
    } else {
      ElMessage.error(response.message || '获取船舶列表失败')
    }
  } catch (error) {
    console.error('获取船舶列表失败:', error)
    ElMessage.error('获取船舶列表失败')
  } finally {
    loading.value = false
  }
}

// 新增船舶
const handleAdd = () => {
  isEdit.value = false
  Object.assign(shipForm, {
    id: 0,
    shipName: '',
    tonnage: 0,
    draft: 0,
    homePort: ''
  })
  dialogVisible.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// 编辑船舶
const handleEdit = (ship: Ship) => {
  isEdit.value = true
  Object.assign(shipForm, {
    id: ship.id,
    shipName: ship.shipName,
    tonnage: Number(ship.tonnage),
    draft: Number(ship.draft),
    homePort: ship.homePort
  })
  dialogVisible.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// 删除船舶
const handleDelete = async (shipId: number) => {
  try {
    await ElMessageBox.confirm('确认删除该船舶？删除后相关数据将无法恢复。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await shipApi.deleteShip(shipId, userStore.userInfo?.id || 1)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      getShipList()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除船舶失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true

    let response
    if (isEdit.value) {
      // 编辑船舶
      const updateData: UpdateShipRequest = {
        id: shipForm.id,
        userId: userStore.userInfo?.id || 1,
        shipName: shipForm.shipName,
        tonnage: Number(shipForm.tonnage),
        draft: Number(shipForm.draft),
        homePort: shipForm.homePort,
        status: 1
      }
      response = await shipApi.updateShip(updateData)
    } else {
      // 新增船舶
      const createData: CreateShipRequest = {
        userId: userStore.userInfo?.id || 1,
        shipName: shipForm.shipName,
        tonnage: Number(shipForm.tonnage),
        draft: Number(shipForm.draft),
        homePort: shipForm.homePort,
        status: 1
      }
      response = await shipApi.addShip(createData)
    }

    if (response.code === 200) {
      ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      getShipList()
    } else {
      ElMessage.error(response.message || (isEdit.value ? '更新失败' : '创建失败'))
    }
  } catch (error: any) {
    console.error('提交表单失败:', error)
    ElMessage.error(error.message || (isEdit.value ? '更新失败' : '创建失败'))
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  getShipList()
})
</script>

<style scoped lang="scss">
.ship-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>