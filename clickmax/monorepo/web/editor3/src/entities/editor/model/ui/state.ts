export class UiState {
  showRightCheckoutMenu = false
  showRightMenu = false
  rightMenuMode: 'settings' | 'settings-summary' = 'settings'
  leftMenuMode: null | 'blocks' | 'pages' | 'layers' = null
  rteIsVisible = false
  firstLoading = true
  popupVisible = false
  drawerFloating = false
  isTemplateBlocksVisible = false
}

export class UiActions {
  constructor(private state: UiState) {}

  setFirstLoading(loading: boolean) {
    this.state.firstLoading = loading
  }

  setRteIsVisible(visible: boolean) {
    this.state.rteIsVisible = visible
    this.state.isTemplateBlocksVisible = false
  }

  setLeftMenuMode(mode: typeof this.state.leftMenuMode) {
    this.state.leftMenuMode = mode
  }

  setShowRightMenu(show: boolean) {
    this.state.showRightMenu = show
  }

  setShowRightCheckoutMenu(show: boolean) {
    this.state.showRightCheckoutMenu = show
  }

  setRightMenuMode(mode: typeof this.state.rightMenuMode) {
    this.state.showRightMenu = true
    this.state.rightMenuMode = mode
  }

  setRightCheckoutMenuMode(mode: typeof this.state.rightMenuMode) {
    this.state.showRightMenu = false
    this.state.showRightCheckoutMenu = true
    this.state.rightMenuMode = mode
  }

  setPopupVisible(visible: boolean) {
    this.state.popupVisible = visible
  }

  setDrawerFloating(floating: boolean) {
    this.state.drawerFloating = floating
  }

  setIsTemplateBlocksVisible(visible: boolean) {
    this.state.isTemplateBlocksVisible = visible
  }
}
