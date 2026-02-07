import { createFileRoute, notFound } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { ReactFlowProvider } from 'reactflow'
import { builderActions } from '@/entities/builder/model/builder-store'
import {
  getFunnelBuilderQueryOptions,
  useGetFunnelBuilderQuery,
} from '@/entities/builder/model/use-get-funnel-builder-query'
import { getFunnelQueryOptions } from '@/entities/funnel/model/get-funnel-query-options'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { useUserQuery } from '@/entities/user/model/use-user-query'
import { funnelBuilderRepository } from '@/shared/api/funnel-builder-repository'
import type { ErrorResponse } from '@/shared/api/http-client'
import { queryClient } from '@/shared/api/query-client'
import { initializePendo } from '@/shared/lib/pendo'
import { funnelSearchSchema } from '@/shared/model/funnel-search-schema'
import { ErrorFullScreen } from '@/shared/ui/error-full-screen'
import { CanvasEdit } from '@/widgets/canvas-edit'
import { Header } from '@/widgets/header'
import { HeaderMobile } from '@/widgets/header-mobile'

export const Route = createFileRoute('/_auth/edit')({
  component: Edit,
  validateSearch: funnelSearchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps: { search } }) => {
    if (!search.funnelPath && !search.projectSlug) {
      throw notFound()
    }

    let funnelId: string
    let projectId: string
    try {
      const funnel = await queryClient.ensureQueryData(getFunnelQueryOptions())
      if (!funnel.id) throw new Error()
      funnelId = funnel.id
      projectId = funnel.projectId
    } catch (_error) {
      throw notFound()
    }

    try {
      await queryClient.ensureQueryData(getFunnelBuilderQueryOptions(funnelId))
    } catch (_error) {
      await funnelBuilderRepository.createFunnel({
        id: funnelId,
        projectId,
      })
      await queryClient.ensureQueryData(getFunnelBuilderQueryOptions(funnelId))
    }
  },
  errorComponent: ({ error }) =>
    ErrorFullScreen({
      code: (error as AxiosError<ErrorResponse>)?.response?.data.code,
    }),
  notFoundComponent: () => ErrorFullScreen({ code: 'common.errors.NOT_FOUND' }),
})

function Edit() {
  const [isMobile, setIsMobile] = useState(false)
  const { data: funnel } = useFunnelQuery()
  const { data: funnelBuilder } = useGetFunnelBuilderQuery(funnel!.id)
  const { data: user } = useUserQuery()

  useEffect(() => {
    if (funnelBuilder) {
      builderActions.setNodes(funnelBuilder.nodes)
      builderActions.setEdges(funnelBuilder.edges)
    }
  }, [funnelBuilder])

  useEffect(() => {
    if (user) {
      initializePendo(user)
    }
  }, [user])

  useEffect(() => {
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
    if (isMobile) {
      setIsMobile(isMobile)
    }
  }, [])
  return (
    <div className="relative h-screen w-screen bg-gray-base">
      {isMobile ? <HeaderMobile /> : <Header />}
      <ReactFlowProvider>
        <CanvasEdit />
      </ReactFlowProvider>

      <div className="absolute inset-0 h-full w-1/2 after:absolute after:inset-0 after:h-full after:w-full after:bg-[radial-gradient(100%_100%_at_0%_0%,rgba(0,174,255,0.04)_0%,rgba(0,174,255,0.00)_100%)] after:backdrop-blur-sm" />

      <div className="absolute inset-0 right-0 left-[50%] h-full w-1/2 before:absolute before:inset-0 before:h-full before:w-full before:bg-[radial-gradient(100%_100%_at_100%_0%,rgba(0,174,255,0.04)_0%,rgba(0,174,255,0.00)_100%)] before:backdrop-blur-sm" />
    </div>
  )
}
