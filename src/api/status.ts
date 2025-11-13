import service from '@/utils/axios'
import type { Result, StatusUpdate } from '@/types/api'

export const statusApi = {
  // 添加状态更新记录
  addStatusUpdate: (statusUpdate: Omit<StatusUpdate, 'id' | 'updateTime' | 'operatorName'>): Promise<Result<boolean>> => {
    return service.post('/status/add', statusUpdate)
  },

  // 获取委托单的状态历史
  getStatusHistory: (entrustId: number): Promise<Result<StatusUpdate[]>> => {
    return service.get('/status/history', { params: { entrustId } })
  },

  // 获取最新状态
  getLatestStatus: (entrustId: number): Promise<Result<StatusUpdate>> => {
    return service.get('/status/latest', { params: { entrustId } })
  }
}