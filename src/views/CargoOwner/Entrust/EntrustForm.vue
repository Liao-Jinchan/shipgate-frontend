<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑委托' : '新建委托'"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form 
      :model="form" 
      :rules="rules" 
      ref="formRef" 
      label-width="100px"
      @submit.prevent
    >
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

      <el-form-item label="货物重量" prop="weight">
        <el-input 
          v-model="form.weight" 
          type="number" 
          placeholder="请输入货物重量"
          :min="0"
        >
          <template #append>吨</template>
        </el-input>
      </el-form-item>

      <el-form-item label="包装方式" prop="packaging">
        <el-select 
          v-model="form.packaging" 
          placeholder="请选择包装方式" 
          style="width: 100%"
        >
          <el-option label="箱装" value="箱装"></el-option>
          <el-option label="袋装" value="袋装"></el-option>
          <el-option label="桶装" value="桶装"></el-option>
          <el-option label="散装" value="散装"></el-option>
          <el-option label="集装箱" value="集装箱"></el-option>
          <el-option label="冷藏箱" value="冷藏箱"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="起始港口" prop="startPort">
        <el-input 
          v-model="form.startPort" 
          placeholder="请输入起始港口"
          maxlength="100"
        ></el-input>
      </el-form-item>

      <el-form-item label="目的港口" prop="destinationPort">
        <el-input 
          v-model="form.destinationPort" 
          placeholder="请输入目的港口"
          maxlength="100"
        ></el-input>
      </el-form-item>

      <el-form-item label="选择船舶" prop="shipId">
        <el-select 
          v-model="form.shipId" 
          placeholder="请选择承运船舶" 
          style="width: 100%"
        >
          <el-option 
            v-for="ship in availableShips" 
            :key="ship.id" 
            :label="`${ship.shipName} (${ship.tonnage}吨)`" 
            :value="ship.id"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        {{ isEdit ? '更新' : '创建' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { entrustApi } from '@/api/entrust'
import { shipApi } from '@/api/ship'
import { useUserStore } from '@/store/modules/user'
import type { CargoEntrust, Ship, CreateCargoEntrustRequest, UpdateCargoEntrustRequest } from '@/types/api'

interface Props {
  modelValue: boolean
  entrustData?: CargoEntrust | null
  isEdit?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isEdit: false
})

const emit = defineEmits(['update:modelValue', 'success'])

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const availableShips = ref<Ship[]>([])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const form = reactive({
  cargoType: '',
  weight: 0,
  packaging: '',
  startPort: '',
  destinationPort: '',
  shipId: 0
})

const rules: FormRules = {
  cargoType: [
    { required: true, message: '请选择货物类型', trigger: 'change' }
  ],
  weight: [
    { required: true, message: '请输入货物重量', trigger: 'blur' },
    { type: 'number', min: 0, message: '重量必须大于0', trigger: 'blur' }
  ],
  packaging: [
    { required: true, message: '请选择包装方式', trigger: 'change' }
  ],
  startPort: [
    { required: true, message: '请输入起始港口', trigger: 'blur' }
  ],
  destinationPort: [
    { required: true, message: '请输入目的港口', trigger: 'blur' }
  ],
  shipId: [
    { required: true, message: '请选择承运船舶', trigger: 'change' }
  ]
}

// 获取可用船舶列表
const getAvailableShips = async () => {
  try {
    // 这里应该调用获取可用船舶的API
    // 暂时使用模拟数据
    availableShips.value = [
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
    if (props.isEdit && props.entrustData) {
      // 编辑委托
      const updateData: UpdateCargoEntrustRequest = {
        id: props.entrustData.id,
        cargoOwnerId: userStore.userInfo?.id || 2,
        shipId: form.shipId,
        cargoType: form.cargoType,
        weight: form.weight,
        packaging: form.packaging,
        startPort: form.startPort,
        destinationPort: form.destinationPort,
        status: props.entrustData.status // 保持原有状态
      }
      response = await entrustApi.updateEntrust(updateData)
    } else {
      // 新建委托
      const createData: CreateCargoEntrustRequest = {
        cargoOwnerId: userStore.userInfo?.id || 2,
        shipId: form.shipId,
        cargoType: form.cargoType,
        weight: form.weight,
        packaging: form.packaging,
        startPort: form.startPort,
        destinationPort: form.destinationPort,
        status: 'PENDING' // 新委托默认状态
      }
      response = await entrustApi.createEntrust(createData)
    }

    if (response.code === 200) {
      ElMessage.success(props.isEdit ? '更新成功' : '创建成功')
      emit('success')
      handleCancel()
    } else {
      ElMessage.error(response.message || (props.isEdit ? '更新失败' : '创建失败'))
    }
  } catch (error) {
    console.error('提交表单失败:', error)
    ElMessage.error(props.isEdit ? '更新失败' : '创建失败')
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
  if (props.isEdit && props.entrustData) {
    Object.assign(form, {
      cargoType: props.entrustData.cargoType,
      weight: props.entrustData.weight,
      packaging: props.entrustData.packaging,
      startPort: props.entrustData.startPort,
      destinationPort: props.entrustData.destinationPort,
      shipId: props.entrustData.shipId
    })
  } else {
    Object.assign(form, {
      cargoType: '',
      weight: 0,
      packaging: '',
      startPort: '',
      destinationPort: '',
      shipId: 0
    })
  }
}

// 监听 visible 变化
watch(visible, (newVal) => {
  if (newVal) {
    getAvailableShips()
    nextTick(() => {
      initFormData()
      formRef.value?.clearValidate()
    })
  }
})
</script>