import { createFileRoute, notFound } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useEffect } from 'react'
import { ReactFlowProvider } from 'reactflow'
import type { Workflow } from '@/entities/workflow/lib/workflow-helpers'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import {
  getWorkflowQueryOptions,
  useGetWorkflowQuery,
} from '@/entities/workflow/model/hooks/use-get-workflow-query'
import { getSharedFlowEntitiesQueryOptions } from '@/entities/workflow/model/hooks/use-shared-flow-entities-query'
import { useLocalWorkflow } from '@/entities/workflow/model/local-workflow'
import { useFlowMetadata } from '@/entities/workflow/model/meta-workflow'
import { openImportFlowModal } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import type { ErrorResponse } from '@/shared/api/http-client'
import { Delay, useDebounce } from '@/shared/lib/hooks/use-debounce'
import i18n from '@/shared/lib/i18n'
import { queryClient } from '@/shared/lib/query-client'
import { ErrorFullScreen } from '@/shared/ui/error-full-screen'
import { Canvas } from '@/widgets/canvas'
import { Header } from '@/widgets/header'

export const Route = createFileRoute('/_auth/import/$flowId')({
  component: Edit,
  errorComponent: ({ error }) =>
    ErrorFullScreen({
      code: (error as AxiosError<ErrorResponse>)?.response?.data.code,
    }),
  notFoundComponent: () => ErrorFullScreen({ code: 'common.errors.NOT_FOUND' }),
  loader: async ({ params }) => {
    try {
      const flowOptions = getWorkflowQueryOptions(params.flowId, true)
      const flow = await queryClient.ensureQueryData(flowOptions)

      if (!flow.id) throw Error(i18n.t('common.errors.NOT_FOUND'))

      const flowEntitiesOptions = getSharedFlowEntitiesQueryOptions(flow.id)
      const flowEntities = await queryClient.ensureQueryData(flowEntitiesOptions)

      if (!flowEntities) throw Error(i18n.t('common.errors.NOT_FOUND'))
    } catch (_error) {
      throw notFound()
    }
  },
})

function Edit() {
  const cancellableDelay = useDebounce(Delay.AutoSaveWorkflow)
  const { actions: builderActions } = useBuilder()
  const {
    snapshot: localWorkflowSnapshot,
    store,
    setFlowId,
    setProcessStepsParams,
  } = useLocalWorkflow()
  const { flowId } = Route.useParams()
  const { data: workflow } = useGetWorkflowQuery(flowId, true)
  const { loadFromWorkflow: loadMetadataFromWorkflow } = useFlowMetadata()
  const user = Route.useRouteContext({ select: (ctx) => ctx.user.profile })

  useEffect(() => {
    setFlowId(flowId)
  }, [flowId])

  useEffect(() => {
    if (!workflow?.steps.length) return

    loadMetadataFromWorkflow(workflow, true)
    setProcessStepsParams({ ownerId: user.id })
    store.steps = workflow.steps
  }, [workflow, store, loadMetadataFromWorkflow, user])

  useEffect(() => {
    if (!workflow) return

    builderActions.updateFromWorkflow(localWorkflowSnapshot as unknown as Workflow)
  }, [localWorkflowSnapshot, cancellableDelay, workflow, builderActions])

  useEffect(() => {
    if (!workflow) return

    void openImportFlowModal({ user: user, flow: workflow })
  }, [workflow, user])

  return (
    <div className="h-screen w-screen bg-gray-base">
      <Header />
      <div className="fixed top-[47px] right-0 bottom-0 left-3/4 sm:left-[473px]">
        <ReactFlowProvider>
          <Canvas />
        </ReactFlowProvider>
      </div>
    </div>
  )
}
