<template>
  <div class="ship-search">
    <el-card>
      <template #header>
        <span>船舶查询</span>
      </template>
      
      <el-form :model="searchForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="船名">
              <el-input v-model="searchForm.shipName" placeholder="输入船名"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="吨位范围">
              <el-input v-model="searchForm.minTonnage" placeholder="最小吨位"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="">
              <el-input v-model="searchForm.maxTonnage" placeholder="最大吨位"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-table :data="shipList" v-loading="loading">
        <el-table-column prop="shipName" label="船名"></el-table-column>
        <el-table-column prop="tonnage" label="吨位"></el-table-column>
        <el-table-column prop="draft" label="吃水"></el-table-column>
        <el-table-column prop="homePort" label="船籍港"></el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewDetail(scope.row)">查看详情</el-button>
            <el-button type="success" size="small" @click="createEntrust(scope.row)">发起委托</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { Ship } from '@/types/api'

const loading = ref(false)
const shipList = ref<Ship[]>([])

const searchForm = reactive({
  shipName: '',
  minTonnage: '',
  maxTonnage: ''
})

// 获取船舶列表
const getShipList = async () => {
  loading.value = true
  try {
    // 模拟数据
    shipList.value = [
      {
        id: 1,
        userId: 1,
        shipName: '测试船舶1',
        tonnage: 1000,
        draft: 5.5,
        homePort: '梧州港',
        status: 1,
        createTime: '2024-01-01 12:00:00'
      },
      {
        id: 2,
        userId: 1,
        shipName: '测试船舶2',
        tonnage: 1500,
        draft: 6.0,
        homePort: '广州港',
        status: 1,
        createTime: '2024-01-02 12:00:00'
      }
    ]
  } catch (error) {
    ElMessage.error('获取船舶列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  getShipList()
}

const handleReset = () => {
  Object.assign(searchForm, {
    shipName: '',
    minTonnage: '',
    maxTonnage: ''
  })
  getShipList()
}

const viewDetail = (ship: Ship) => {
  ElMessage.info('查看船舶详情：' + ship.shipName)
}

const createEntrust = (ship: Ship) => {
  ElMessage.info('为船舶创建委托：' + ship.shipName)
}

onMounted(() => {
  getShipList()
})
</script>

<style scoped lang="scss">
.ship-search {
  .el-table {
    margin-top: 20px;
  }
}
</style>