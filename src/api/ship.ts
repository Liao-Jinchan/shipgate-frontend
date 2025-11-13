import service from '@/utils/axios'
import type { Result, Ship, CreateShipRequest, UpdateShipRequest } from '@/types/api'

export const shipApi = {
  // 获取用户船舶列表
  getShipList: (userId: number): Promise<Result<Ship[]>> => {
    return service.get('/ship/list', { params: { userId } })
  },

  // 添加船舶
  addShip: (ship: CreateShipRequest): Promise<Result<boolean>> => {
    return service.post('/ship/add', ship)
  },

  // 删除船舶
  deleteShip: (shipId: number, userId: number): Promise<Result<boolean>> => {
    return service.post('/ship/delete', { shipId, userId })
  },

  // 搜索船舶
  searchShips: (shipName: string): Promise<Result<Ship[]>> => {
    return service.get('/ship/search', { params: { shipName } })
  },

  // 获取船舶详情
  getShipDetail: (shipId: number): Promise<Result<Ship>> => {
    return service.get('/ship/detail', { params: { shipId } })
  },

  // 更新船舶信息
  updateShip: (ship: UpdateShipRequest): Promise<Result<boolean>> => {
    return service.put('/ship/update', ship)
  }
}