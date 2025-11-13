import service from '@/utils/axios'
import type { Result, LockApplication } from '@/types/api'

export const applicationApi = {
  // 提交报闸申请
  submitApplication: (application: Omit<LockApplication, 'id' | 'createTime' | 'updateTime' | 'shipName' | 'userName' | 'userId' | 'status'>): Promise<Result<boolean>> => {
    return service.post('/application/submit', application)
  },

  // 获取船舶的报闸申请列表
  getApplicationsByShip: (shipId: number): Promise<Result<LockApplication[]>> => {
    return service.get('/application/listByShip', { params: { shipId } })
  },

  // 获取所有报闸申请（管理员用）
  getAllApplications: (status?: string): Promise<Result<LockApplication[]>> => {
    return service.get('/application/listAll', { params: { status } })
  },

  // 审核报闸申请
  reviewApplication: (applicationId: number, status: string, rejectReason?: string): Promise<Result<boolean>> => {
    return service.post('/application/review', { applicationId, status, rejectReason })
  },

  // 获取报闸申请详情
  getApplicationDetail: (applicationId: number): Promise<Result<LockApplication>> => {
    return service.get('/application/detail', { params: { applicationId } })
  },

  // 取消报闸申请
  cancelApplication: (applicationId: number): Promise<Result<boolean>> => {
    return service.post('/application/cancel', { applicationId })
  },

  // 更新报闸申请 - 新增方法
  updateApplication: (application: LockApplication): Promise<Result<boolean>> => {
    return service.put('/application/update', application)
  }
}