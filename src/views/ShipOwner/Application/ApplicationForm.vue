<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑报闸申请' : '新建报闸申请'"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form 
      :model="form" 
      :rules="rules" 
      ref="formRef" 
      label-width="120px"
      @submit.prevent
    >
      <el-form-item label="选择船舶" prop="shipId">
        <el-select 
          v-model="form.shipId" 
          placeholder="请选择船舶" 
          style="width: 100%"
          :disabled="isEdit"
        >
          <el-option 
            v-for="ship in shipList" 
            :key="ship.id" 
            :label="ship.shipName" 
            :value="ship.id"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="预计到闸时间" prop="estimatedArrivalTime">
        <el-date-picker
          v-model="form.estimatedArrivalTime"
          type="datetime"
          placeholder="选择日期时间"
          style="width: 100%"
          :disabled-date="disabledDate"
        />
      </el-form-item>

      <el-form-item label="货物类型" prop="cargoType">
        <el-select 
          v-model="form.cargoType" 
          placeholder="请选择货物类型" 
          style="width: 100%"
        >
          <el-option label="普通货物" value="普通货物"></el-option>
          <el-option label="危险品" value="危险品"></el-option>
          <el-option label="冷链货物" value="冷链货物"></el-option>
          <el-option label="大宗商品" value="大宗商品"></el-option>
          <el-option label="集装箱" value="集装箱"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="货物描述" prop="cargoDescription">
        <el-input
          v-model="form.cargoDescription"
          type="textarea"
          :rows="4"
          placeholder="请详细描述货物信息，包括货物名称、包装方式、特殊要求等"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <el-form-item v-if="form.cargoType === '危险品'" label="危险品说明">
        <el-alert
          title="危险品运输需要特殊审批，请确保已获得相关许可"
          type="warning"
          :closable="false"
          show-icon
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        {{ isEdit ? '更新' : '提交' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { applicationApi } from '@/api/application'
import { shipApi } from '@/api/ship'
import { useUserStore } from '@/store/modules/user'
import type { LockApplication, Ship } from '@/types/api'

interface Props {
  modelValue: boolean
  applicationData?: LockApplication | null
  isEdit?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isEdit: false
})

const emit = defineEmits(['update:modelValue', 'success'])

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const shipList = ref<Ship[]>([])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const form = reactive({
  shipId: 0,
  estimatedArrivalTime: '',
  cargoType: '',
  cargoDescription: ''
})

const rules: FormRules = {
  shipId: [
    { required: true, message: '请选择船舶', trigger: 'change' }
  ],
  estimatedArrivalTime: [
    { required: true, message: '请选择预计到闸时间', trigger: 'change' }
  ],
  cargoType: [
    { required: true, message: '请选择货物类型', trigger: 'change' }
  ],
  cargoDescription: [
    { required: true, message: '请输入货物描述', trigger: 'blur' },
    { min: 10, max: 500, message: '货物描述长度在 10 到 500 个字符', trigger: 'blur' }
  ]
}

// 禁用过去的日期
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
}

// 获取船舶列表
const getShipList = async () => {
  try {
    const response = await shipApi.getShipList(userStore.userInfo?.id || 1)
    if (response.code === 200) {
      shipList.value = response.data
    } else {
      // 模拟数据
      shipList.value = [
        {
          id: 1,
          userId: 1,
          shipName: '西江001号',
          tonnage: 1500,
          draft: 5.8,
          homePort: '梧州港',
          status: 1,
          createTime: '2024-01-01T08:00:00'
        },
        {
          id: 2,
          userId: 1,
          shipName: '西江002号',
          tonnage: 2000,
          draft: 6.2,
          homePort: '广州港',
          status: 1,
          createTime: '2024-01-02T10:00:00'
        }
      ]
    }
  } catch (error) {
    console.error('获取船舶列表失败:', error)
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
    if (props.isEdit && props.applicationData) {
      // 编辑时，使用完整的应用数据
      const updateData = {
        ...props.applicationData,
        ...form
      }
      response = await applicationApi.updateApplication(updateData)
    } else {
      // 新建时，只提交必需字段
      response = await applicationApi.submitApplication(form)
    }

    if (response.code === 200) {
      ElMessage.success(props.isEdit ? '更新成功' : '提交成功')
      emit('success')
      handleCancel()
    } else {
      ElMessage.error(response.message || (props.isEdit ? '更新失败' : '提交失败'))
    }
  } catch (error) {
    console.error('提交表单失败:', error)
    ElMessage.error(props.isEdit ? '更新失败' : '提交失败')
  } finally {
    submitting.value = false
  }
}

// 取消
const handleCancel = () => {
  visible.value = false
  formRef.value?.resetFields()
}

// 初始化表单数据
const initFormData = () => {
  if (props.isEdit && props.applicationData) {
    Object.assign(form, {
      shipId: props.applicationData.shipId,
      estimatedArrivalTime: props.applicationData.estimatedArrivalTime,
      cargoType: props.applicationData.cargoType,
      cargoDescription: props.applicationData.cargoDescription
    })
  } else {
    Object.assign(form, {
      shipId: 0,
      estimatedArrivalTime: '',
      cargoType: '',
      cargoDescription: ''
    })
  }
}

// 监听 visible 变化
watch(visible, (newVal) => {
  if (newVal) {
    getShipList()
    nextTick(() => {
      initFormData()
      formRef.value?.clearValidate()
    })
  }
})
</script>