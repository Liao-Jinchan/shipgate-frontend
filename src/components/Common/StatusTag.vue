<template>
  <el-tag :type="getStatusType(props.status)" size="small">
    {{ getStatusText(props.status) }}
  </el-tag>
</template>

<script setup lang="ts">
interface Props {
  status: string
}

const props = defineProps<Props>()

const getStatusType = (status: string) => {
  const map: any = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'danger',
    SCHEDULED: 'info',
    ACCEPTED: 'info',
    LOADING: 'primary',
    TRANSPORTING: 'success',
    DELIVERED: 'success'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: any = {
    PENDING: '待审核',
    APPROVED: '已通过',
    REJECTED: '已驳回',
    SCHEDULED: '已排班',
    ACCEPTED: '已接受',
    LOADING: '装货中',
    TRANSPORTING: '运输中',
    DELIVERED: '已完成'
  }
  return map[status] || status
}
</script>