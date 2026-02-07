/* eslint-disable boundaries/element-types */
import NiceModal from '@ebay/nice-modal-react'
import type { DetailProductModalProps } from '../product-detail-modal/ui/products-detail-drawer'
import type { ProjectsFilterDrawerProps } from '../projects/projects-filter-drawer/ui/projects-filter-drawer'

export const openProductDetailDrawer = (props: DetailProductModalProps) =>
  NiceModal.show('ProductDetailDrawer', props)

export const closeProductDetailDrawer = () => void NiceModal.hide('ProductDetailDrawer')

export const openProjectDetailDrawer = () => NiceModal.show('ProjectDetailDrawer')

export const closeProjectDetailDrawer = () => void NiceModal.hide('ProjectDetailDrawer')

export const openProjectsFilterDrawer = (props?: ProjectsFilterDrawerProps) =>
  NiceModal.show('ProjectsFilterDrawer', props)

export const closeProjectsFilterDrawer = () => void NiceModal.hide('ProjectsFilterDrawer')
