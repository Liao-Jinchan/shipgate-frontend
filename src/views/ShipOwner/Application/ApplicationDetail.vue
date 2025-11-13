<template>
  <el-dialog
    v-model="visible"
    title="报闸申请详情"
    width="600px"
    :close-on-click-modal="false"
  >
    <div v-loading="loading">
      <el-descriptions :column="2" border v-if="applicationDetail">
        <el-descriptions-item label="船舶名称">
          {{ applicationDetail.shipName }}
        </el-descriptions-item>
        <el-descriptions-item label="申请人">
          {{ applicationDetail.userName }}
        </el-descriptions-item>
        <el-descriptions-item label="预计到闸时间">
          {{ formatDate(applicationDetail.estimatedArrivalTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="货物类型">
          {{ applicationDetail.cargoType }}
        </el-descriptions-item>
        <el-descriptions-item label="货物描述" :span="2">
          {{ applicationDetail.cargoDescription }}
        </el-descriptions-item>
        <el-descriptions-item label="申请状态">
          <StatusTag :status="applicationDetail.status" />
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">
          {{ formatDate(applicationDetail.createTime) }}
        </el-descriptions-item>
        <el-descriptions-item 
          v-if="applicationDetail.rejectReason" 
          label="驳回原因" 
          :span="2"
        >
          <el-alert
            :title="applicationDetail.rejectReason"
            type="error"
            :closable="false"
            show-icon
          />
        </el-descriptions-item>
      </el-descriptions>

      <!-- 状态历史 -->
      <el-card v-if="statusHistory.length > 0" style="margin-top: 20px;">
        <template #header>
          <span>状态历史</span>
        </template>
        <el-timeline>
          <el-timeline-item
            v-for="(status, index) in statusHistory"
            :key="index"
            :timestamp="formatDate(status.updateTime)"
          >
            {{ getStatusText(status.status) }}
            <div v-if="status.description" style="color: #666; font-size: 12px;">
              {{ status.description }}
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>

    <template #footer>
      <el-button @click="handleClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { applicationApi } from '@/api/application'
import type { LockApplication, StatusUpdate } from '@/types/api'
import { formatDate } from '@/utils/common'
import StatusTag from '@/components/Common/StatusTag.vue'

interface Props {
  modelValue: boolean
  applicationId: number
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'refresh'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const loading = ref(false)
const applicationDetail = ref<LockApplication | null>(null)
const statusHistory = ref<StatusUpdate[]>([])

// 获取状态文本
const getStatusText = (status: string) => {
  const map: any = {
    PENDING: '提交申请',
    APPROVED: '审核通过',
    REJECTED: '审核驳回',
    SCHEDULED: '已排班'
  }
  return map[status] || status
}

// 获取申请详情
const getApplicationDetail = async () => {
  if (!props.applicationId) return

  loading.value = true
  try {
    const response = await applicationApi.getApplicationDetail(props.applicationId)
    if (response.code === 200) {
      applicationDetail.value = response.data
      // 这里应该获取状态历史，暂时模拟数据
      statusHistory.value = [
        {
          id: 1,
          entrustId: props.applicationId,
          status: 'PENDING',
          description: '提交报闸申请',
          updateTime: applicationDetail.value.createTime,
          operatorId: applicationDetail.value.userId,
          operatorName: applicationDetail.value.userName
        }
      ]
    } else {
      console.error('获取申请详情失败:', response.message)
    }
  } catch (error) {
    console.error('获取申请详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 关闭对话框
const handleClose = () => {
  visible.value = false
}

// 监听 applicationId 变化
watch(() => props.applicationId, (newVal) => {
  if (newVal) {
    getApplicationDetail()
  } else {
    applicationDetail.value = null
    statusHistory.value = []
  }
})

// 监听 visible 变化
watch(visible, (newVal) => {
  if (newVal && props.applicationId) {
    getApplicationDetail()
  }
})
</script>