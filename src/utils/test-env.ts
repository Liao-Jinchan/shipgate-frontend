// 测试环境变量类型
export const checkEnv = () => {
  console.log('App Title:', import.meta.env.VITE_APP_TITLE)
  console.log('API Base URL:', import.meta.env.VITE_APP_API_BASE_URL)
  console.log('Mode:', import.meta.env.MODE)
  console.log('Dev:', import.meta.env.DEV)
  console.log('Prod:', import.meta.env.PROD)
  
  return {
    title: import.meta.env.VITE_APP_TITLE,
    apiBaseUrl: import.meta.env.VITE_APP_API_BASE_URL,
    mode: import.meta.env.MODE,
    isDev: import.meta.env.DEV,
    isProd: import.meta.env.PROD
  }
}