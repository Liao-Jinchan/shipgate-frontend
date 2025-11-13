import service from '@/utils/axios'
import type { Result, CargoEntrust, CreateCargoEntrustRequest, UpdateCargoEntrustRequest } from '@/types/api'

export const entrustApi = {
  // 创建货物委托
  createEntrust: (entrust: CreateCargoEntrustRequest): Promise<Result<boolean>> => {
    return service.post('/entrust/create', entrust)
  },

  // 获取货主的委托列表
  getEntrustsByOwner: (cargoOwnerId: number): Promise<Result<CargoEntrust[]>> => {
    return service.get('/entrust/listByOwner', { params: { cargoOwnerId } })
  },

  // 获取船舶的委托列表
  getEntrustsByShip: (shipId: number): Promise<Result<CargoEntrust[]>> => {
    return service.get('/entrust/listByShip', { params: { shipId } })
  },

  // 接受货物委托
  acceptEntrust: (entrustId: number, shipId: number): Promise<Result<boolean>> => {
    return service.post('/entrust/accept', { entrustId, shipId })
  },

  // 拒绝货物委托
  rejectEntrust: (entrustId: number, reason: string): Promise<Result<boolean>> => {
    return service.post('/entrust/reject', { entrustId, reason })
  },

  // 更新货物状态
  updateEntrustStatus: (entrustId: number, status: string): Promise<Result<boolean>> => {
    return service.post('/entrust/updateStatus', { entrustId, status })
  },

  // 获取委托详情
  getEntrustDetail: (entrustId: number): Promise<Result<CargoEntrust>> => {
    return service.get('/entrust/detail', { params: { entrustId } })
  },

  // 更新委托信息
  updateEntrust: (entrust: UpdateCargoEntrustRequest): Promise<Result<boolean>> => {
    return service.put('/entrust/update', entrust)
  }
}