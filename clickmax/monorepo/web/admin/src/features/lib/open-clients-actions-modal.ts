/* eslint-disable boundaries/element-types */
import NiceModal from '@ebay/nice-modal-react'

export const openColumnsDrawer = () => NiceModal.show('ColumnsDrawer')

export const closeColumnsDrawer = () => void NiceModal.hide('ColumnsDrawer')

export const openExportCsvModal = () => NiceModal.show('ExportCsvModal')

export const closeExportCsvModal = () => void NiceModal.hide('ExportCsvModal')

export const openClientsFilterDrawer = () => NiceModal.show('ClientsFilterDrawer')

export const closeClientsFilterDrawer = () => void NiceModal.hide('ClientsFilterDrawer')

export const openBlockUserModal = ({
  clientId,
  isBlocked,
}: {
  clientId: string
  isBlocked: boolean
}) => NiceModal.show('BlockUserModal', { clientId, isBlocked })
export const closeBlockUserModal = () => NiceModal.hide('BlockUserModal')

export const openBlockUsersModal = ({ isBlocked }: { isBlocked: boolean }) =>
  NiceModal.show('BlockUsersModal', { isBlocked })
export const closeBlockUsersModal = () => NiceModal.hide('BlockUsersModal')

export const openImportCSVModal = () => NiceModal.show('ImportCSVModal')
export const closeImportCSVModal = () => NiceModal.hide('ImportCSVModal')

export const openRegisterUserModal = () => NiceModal.show('RegisterUserModal')
export const closeRegisterUserModal = () => NiceModal.hide('RegisterUserModal')
