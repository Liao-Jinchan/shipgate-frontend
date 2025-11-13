import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarOpened = ref(true)
  const language = ref('zh-cn')
  const theme = ref('light')

  const toggleSidebar = () => {
    sidebarOpened.value = !sidebarOpened.value
  }

  const setLanguage = (lang: string) => {
    language.value = lang
  }

  const setTheme = (newTheme: string) => {
    theme.value = newTheme
  }

  return {
    sidebarOpened,
    language,
    theme,
    toggleSidebar,
    setLanguage,
    setTheme
  }
})