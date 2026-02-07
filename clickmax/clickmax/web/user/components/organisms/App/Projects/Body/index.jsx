'use client'

import { Skeleton } from '@/components/atoms'
import { useSnapshot } from 'valtio'
import { ElevioModal, ImportFunnelModal, ProjectCard } from '@/components/molecules'
import { ElevioCategories, Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import ExceededModal from '../../ExceededModal'
import { projectActions } from '@/store/ducks/project'
import { useEffect } from 'react'
import buildPayload from '@/utils/buildPayload'
import { DeleteModal, NotFound } from '..'
import { useRouter } from '@/hooks'
import { affiliatesActions } from '@/store/ducks/affiliates'
import InactivatedModal from '../InactivatedModal'

export default function Body () {
  const {
    project: { listAll, refetch },
    projectFilters,
    shareFunnel: share,
    user: { access },
    affiliates
  } = useSnapshot(globalStore)

  const { isProjectsAffiliated } = useRouter()

  const projects = [
    ...(!isProjectsAffiliated ? [{ id: 'blank', blank: true, name: 'blank' }] : []),
    ...(isProjectsAffiliated ? [{ id: 'marketplace', marketplace: true, name: 'marketplace' }] : []),
    ...(Array.isArray(listAll.data) ? listAll.data : []),
  ]

  if (Array.isArray(affiliates.getAffiliatedProjects.data)) {
    affiliates.getAffiliatedProjects.data.forEach((item2) => {
      const index = projects.findIndex(item1 => item1.id === item2.id)
      if (index !== -1) {
        projects[index] = { ...projects[index], ...item2 }
      }
    })
  }

  if (Array.isArray(affiliates.getOwnerProjects.data)) {
    affiliates.getOwnerProjects.data.forEach((item2) => {
      const index = projects.findIndex(item1 => item1.id === item2.id)
      if (index !== -1) {
        projects[index] = { ...projects[index], ...item2 }
      }
    })
  }

  useEffect(() => {
    const keys = ['column', 'order']

    projectActions.listAll(
      buildPayload(keys, projectFilters?.filters, {
        page: projectFilters.filters.page,
        perPage: projectFilters.filters.perPage,
        ...(isProjectsAffiliated && { affiliated: true })
      })
    )

    affiliatesActions.getOwnerProjects()
    affiliatesActions.getAffiliatedProjects()
  }, [refetch, projectFilters.filters.page, projectFilters.filters.perPage])

  useEffect(() => {
    if (share.token && (access?.legacy || access?.plan === 'advanced')) {
      globalActions.modal.open({ id: Modals.IMPORT_FUNNEL })
    }
    if (share.verify.isError && !share.token) {
      globalActions.modal.open({ id: Modals.IMPORT_FUNNEL_ERROR, info: { error: share.verify.error?.field } })
    }
    if (share.token && access?.plan === 'basic') {
      globalActions.modal.open({ id: Modals.IMPORT_FUNNEL_ACCESS })
    }
  }, [share, access])

  return (
    <>
      {listAll.firstLoading
        ? (
          <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
          )
        : projects && projects.length > 0
          ? (
            <div className='w-full flex flex-wrap gap-5 pt-10'>
              {projects.map((row, i) => <ProjectCard key={i} {...row} />)}
            </div>
            )
          : (
            <NotFound />
            )}

      {projects?.length > 0 && (
        <ElevioModal
          category="Projetos"
          categoryId={ElevioCategories.PROJECT}
        />
      )}

      <DeleteModal />
      <ExceededModal />
      <ImportFunnelModal />
      <ImportFunnelModal.Error />
      <ImportFunnelModal.Access />
      <InactivatedModal />
    </>
  )
}
