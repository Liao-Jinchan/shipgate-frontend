export interface Result<T = any> {
  code: number
  message: string
  data: T
}

export interface User {
  id: number
  username: string
  role: string
  realName: string
  phone: string
  email: string
  createTime?: string
  updateTime?: string
}

// 完整的 Ship 类型（用于从后端接收的数据）
export interface Ship {
  id: number
  userId: number
  shipName: string
  tonnage: number
  draft: number
  homePort: string
  status: number
  createTime: string
}

// 用于创建船舶的请求类型
export interface CreateShipRequest {
  userId: number
  shipName: string
  tonnage: number
  draft: number
  homePort: string
  status?: number
}

// 用于更新船舶的请求类型
export interface UpdateShipRequest {
  id: number
  userId: number
  shipName: string
  tonnage: number
  draft: number
  homePort: string
  status: number
}

export interface LockApplication {
  id: number
  shipId: number
  estimatedArrivalTime: string
  cargoType: string
  cargoDescription: string
  status: string
  rejectReason?: string
  createTime: string
  updateTime: string
  shipName: string
  userName: string
  userId: number
}

// 完整的 CargoEntrust 类型（用于从后端接收的数据）
export interface CargoEntrust {
  id: number
  cargoOwnerId: number
  shipId: number
  cargoType: string
  weight: number
  packaging: string
  startPort: string
  destinationPort: string
  status: string
  createTime: string
  updateTime: string
  shipName: string
  cargoOwnerName: string
  userName: string
}

// 用于创建货物委托的请求类型
export interface CreateCargoEntrustRequest {
  cargoOwnerId: number
  shipId: number
  cargoType: string
  weight: number
  packaging: string
  startPort: string
  destinationPort: string
  status?: string  // 可选，后端通常会设置默认值
}

// 用于更新货物委托的请求类型
export interface UpdateCargoEntrustRequest {
  id: number
  cargoOwnerId: number
  shipId: number
  cargoType: string
  weight: number
  packaging: string
  startPort: string
  destinationPort: string
  status: string
}

export interface StatusUpdate {
  id: number
  entrustId: number
  status: string
  description: string
  updateTime: string
  operatorId: number
  operatorName: string
}

// 仪表盘统计数据类型
export interface DashboardStats {
  shipCount: number
  pendingApplicationCount: number
  pendingEntrustCount: number
  unreadMessageCount: number
  todayLockCount: number
  pendingEventCount: number
  completedEntrustCount: number
  charts: {
    applicationStatus: Record<string, number>
    cargoStatus: Record<string, number>
  }
}