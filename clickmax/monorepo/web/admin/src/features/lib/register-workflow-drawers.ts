/* eslint-disable boundaries/element-types */
import NiceModal from '@ebay/nice-modal-react'
import { BlockUserModal } from '../block-user-modal/index'
import { BlockUsersModal } from '../block-users-modal/index'
import { ColumnsDrawer } from '../columns-drawer/index'
import { ExportCsvModal } from '../export-csv-modal/index'
import { ClientsFilterDrawer } from '../filters-drawer/index'
import { ImportCSVModal } from '../import-csv-modal'
import { ProductDetailDrawer } from '../product-detail-modal/ui/products-detail-drawer'
import { ProjectDetailDrawer } from '../projects/project-detail-modal/ui/project-detail-drawer'
import { ProjectsFilterDrawer } from '../projects/projects-filter-drawer/ui/projects-filter-drawer'
import { RegisterUserModal } from '../register-user-modal'

NiceModal.register('ProductDetailDrawer', ProductDetailDrawer)
NiceModal.register('ProjectDetailDrawer', ProjectDetailDrawer)
NiceModal.register('ProjectsFilterDrawer', ProjectsFilterDrawer)
NiceModal.register('ColumnsDrawer', ColumnsDrawer)
NiceModal.register('ExportCsvModal', ExportCsvModal)
NiceModal.register('ClientsFilterDrawer', ClientsFilterDrawer)
NiceModal.register('BlockUserModal', BlockUserModal)
NiceModal.register('BlockUsersModal', BlockUsersModal)
NiceModal.register('ImportCSVModal', ImportCSVModal)
NiceModal.register('RegisterUserModal', RegisterUserModal)
