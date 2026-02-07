import { defineStore } from 'pinia'

export const useAppSideMenuStore = defineStore('appSideMenuStore', {
  state: () => ({
    isAppSideMenuHidden: false,
    isAppSideMenuExpanded: true
  }),
  actions: {
    toggleAppSideMenu() {
      this.isAppSideMenuExpanded = !this.isAppSideMenuExpanded
    },
    showAppSideMenu() {
      this.isAppSideMenuHidden = true
      this.isAppSideMenuExpanded = true
    },
    hideAppSideMenu() {
      this.isAppSideMenuHidden = false
      this.isAppSideMenuExpanded = false
    }
  }
})
