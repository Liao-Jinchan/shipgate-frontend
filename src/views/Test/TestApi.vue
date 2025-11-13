<template>
  <div class="test-api">
    <el-card>
      <template #header>
        <h2>API 接口测试页面</h2>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>报闸申请接口测试</span>
            </template>
            <el-button @click="testGetApplications" type="primary">获取报闸申请列表</el-button>
            <el-button @click="testGetPendingApplications" type="success">获取待审核申请</el-button>
            <div class="result-container">
              <h4>响应结果:</h4>
              <pre>{{ applicationResult }}</pre>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>货物委托接口测试</span>
            </template>
            <el-button @click="testGetEntrustsByOwner" type="primary">获取货主委托</el-button>
            <el-button @click="testGetEntrustsByShip" type="success">获取船舶委托</el-button>
            <div class="result-container">
              <h4>响应结果:</h4>
              <pre>{{ entrustResult }}</pre>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>状态历史接口测试</span>
            </template>
            <el-button @click="testGetStatusHistory" type="primary">获取状态历史</el-button>
            <div class="result-container">
              <h4>响应结果:</h4>
              <pre>{{ statusResult }}</pre>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>船舶接口测试</span>
            </template>
            <el-button @click="testGetShips" type="primary">获取船舶列表</el-button>
            <div class="result-container">
              <h4>响应结果:</h4>
              <pre>{{ shipResult }}</pre>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { applicationApi, entrustApi, statusApi, shipApi } from '@/api'

const applicationResult = ref('')
const entrustResult = ref('')
const statusResult = ref('')
const shipResult = ref('')

const testGetApplications = async () => {
  try {
    const response = await applicationApi.getAllApplications()
    applicationResult.value = JSON.stringify(response, null, 2)
    ElMessage.success('获取报闸申请列表成功')
  } catch (error) {
    applicationResult.value = JSON.stringify(error, null, 2)
    ElMessage.error('获取报闸申请列表失败')
  }
}

const testGetPendingApplications = async () => {
  try {
    const response = await applicationApi.getAllApplications('PENDING')
    applicationResult.value = JSON.stringify(response, null, 2)
    ElMessage.success('获取待审核申请成功')
  } catch (error) {
    applicationResult.value = JSON.stringify(error, null, 2)
    ElMessage.error('获取待审核申请失败')
  }
}

const testGetEntrustsByOwner = async () => {
  try {
    const response = await entrustApi.getEntrustsByOwner(2) // 使用你提供的 cargoOwnerId=2
    entrustResult.value = JSON.stringify(response, null, 2)
    ElMessage.success('获取货主委托成功')
  } catch (error) {
    entrustResult.value = JSON.stringify(error, null, 2)
    ElMessage.error('获取货主委托失败')
  }
}

const testGetEntrustsByShip = async () => {
  try {
    const response = await entrustApi.getEntrustsByShip(1) // 使用你提供的 shipId=1
    entrustResult.value = JSON.stringify(response, null, 2)
    ElMessage.success('获取船舶委托成功')
  } catch (error) {
    entrustResult.value = JSON.stringify(error, null, 2)
    ElMessage.error('获取船舶委托失败')
  }
}

const testGetStatusHistory = async () => {
  try {
    const response = await statusApi.getStatusHistory(1) // 使用你提供的 entrustId=1
    statusResult.value = JSON.stringify(response, null, 2)
    ElMessage.success('获取状态历史成功')
  } catch (error) {
    statusResult.value = JSON.stringify(error, null, 2)
    ElMessage.error('获取状态历史失败')
  }
}

const testGetShips = async () => {
  try {
    const response = await shipApi.getShipList(1) // 假设用户ID为1
    shipResult.value = JSON.stringify(response, null, 2)
    ElMessage.success('获取船舶列表成功')
  } catch (error) {
    shipResult.value = JSON.stringify(error, null, 2)
    ElMessage.error('获取船舶列表失败')
  }
}
</script>

<style scoped lang="scss">
.test-api {
  padding: 20px;

  .result-container {
    margin-top: 15px;
    padding: 10px;
    background-color: #f5f5f5;
    border-radius: 4px;
    max-height: 300px;
    overflow-y: auto;

    pre {
      margin: 0;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
  }
}
</style>