import NiceModal from '@ebay/nice-modal-react'
import type { NavigateFn } from '@tanstack/react-router'

export const openLogoutModal = (navigate: NavigateFn) =>
  void NiceModal.show('LogoutModal', { navigate })
export const closeLogoutModal = () => void NiceModal.hide('LogoutModal')
