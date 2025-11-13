import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register/Register.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/test',
    name: 'Test',
    component: () => import('@/views/Test/TestApi.vue'),
    meta: { requiresAuth: false }
  },
  // 船主端路由
  {
    path: '/shipowner',
    name: 'ShipOwner',
    component: () => import('@/views/ShipOwner/ShipOwnerLayout.vue'),
    redirect: '/shipowner/dashboard',
    meta: { requiresAuth: true, role: 'shipowner' },
    children: [
      {
        path: 'dashboard',
        name: 'ShipOwnerDashboard',
        component: () => import('@/views/ShipOwner/Dashboard/Dashboard.vue')
      },
      {
        path: 'ships',
        name: 'ShipOwnerShips',
        component: () => import('@/views/ShipOwner/Ship/ShipList.vue')
      },
      {
        path: 'applications',
        name: 'ShipOwnerApplications',
        component: () => import('@/views/ShipOwner/Application/ApplicationList.vue')
      },
      {
        path: 'entrusts',
        name: 'ShipOwnerEntrusts',
        component: () => import('@/views/ShipOwner/Entrust/EntrustList.vue')
      }
    ]
  },
  // 货主端路由
  {
    path: '/cargoowner',
    name: 'CargoOwner',
    component: () => import('@/views/CargoOwner/CargoOwnerLayout.vue'),
    redirect: '/cargoowner/dashboard',
    meta: { requiresAuth: true, role: 'cargoowner' },
    children: [
      {
        path: 'dashboard',
        name: 'CargoOwnerDashboard',
        component: () => import('@/views/CargoOwner/Dashboard/Dashboard.vue')
      },
      {
        path: 'ship-search',
        name: 'ShipSearch',
        component: () => import('@/views/CargoOwner/ShipSearch/ShipSearch.vue')
      },
      {
        path: 'entrusts',
        name: 'CargoOwnerEntrusts',
        component: () => import('@/views/CargoOwner/Entrust/EntrustList.vue')
      },
      {
        path: 'tracking',
        name: 'Tracking',
        component: () => import('@/views/CargoOwner/Tracking/Tracking.vue')
      }
    ]
  },
  // 管理员端路由
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/Admin/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/Admin/Dashboard/Dashboard.vue')
      },
      {
        path: 'applications',
        name: 'AdminApplications',
        component: () => import('@/views/Admin/Application/ApplicationList.vue')
      },
      {
        path: 'schedule',
        name: 'AdminSchedule',
        component: () => import('@/views/Admin/Schedule/ScheduleList.vue')
      }
    ]
  },
  // 404页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn()) {
    next('/login')
  } else if (to.meta.role && userStore.userInfo?.role !== to.meta.role) {
    // 角色权限检查
    next('/login')
  } else {
    next()
  }
})

export default router