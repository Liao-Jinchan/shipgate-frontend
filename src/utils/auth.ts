import { ref } from 'vue'
import type { User } from '@/types/api'

// 模拟用户数据
const mockUsers = [
  {
    id: 1,
    username: 'shipowner1',
    password: '123456',
    role: 'shipowner',
    realName: '船主张先生',
    phone: '13800138001',
    email: 'shipowner@example.com'
  },
  {
    id: 2,
    username: 'cargoowner1',
    password: '123456',
    role: 'cargoowner',
    realName: '货主李女士',
    phone: '13800138002',
    email: 'cargoowner@example.com'
  },
  {
    id: 3,
    username: 'admin1',
    password: '123456',
    role: 'admin',
    realName: '管理员王先生',
    phone: '13800138003',
    email: 'admin@example.com'
  }
]

export const login = async (username: string, password: string): Promise<{ user: User; token: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = mockUsers.find(u => u.username === username && u.password === password)
      if (user) {
        const { password: _, ...userInfo } = user
        resolve({
          user: userInfo,
          token: `mock-token-${user.id}`
        })
      } else {
        reject(new Error('用户名或密码错误'))
      }
    }, 1000)
  })
}

export const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
}

export const getCurrentUser = (): User | null => {
  const userInfo = localStorage.getItem('userInfo')
  return userInfo ? JSON.parse(userInfo) : null
}