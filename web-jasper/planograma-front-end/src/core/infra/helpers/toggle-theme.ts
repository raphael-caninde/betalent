import type { Ref } from 'vue'

import { getTheme } from './get-theme'

export function toggleTheme(darkMode: Ref<boolean, boolean>) {
  if (getTheme() === 'dark') {
    darkMode.value = false
    document.documentElement.classList.remove('app-dark')
    localStorage.setItem('theme', 'light')
    return
  }
  darkMode.value = true
  document.documentElement.classList.add('app-dark')
  localStorage.setItem('theme', 'dark')
}
