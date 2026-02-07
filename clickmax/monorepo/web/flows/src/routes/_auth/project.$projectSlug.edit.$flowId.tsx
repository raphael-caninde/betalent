import { createFileRoute, notFound } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useEffect } from 'react'
import { ReactFlowProvider } from 'reactflow'
import { useGetUserQuery } from '@/entities/user/model/use-get-profile-query'
import { FlowValidationMode } from '@/entities/workflow/lib/validation/validation-helpers'
import { createTriggerStep } from '@/entities/workflow/lib/workflow-factory'
import { getStartStepId, type Workflow } from '@/entities/workflow/lib/workflow-helpers'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import { useEditWorkflowMutation } from '@/entities/workflow/model/hooks/use-edit-workflow-mutation'
import {
  getWorkflowQueryOptions,
  useGetWorkflowQuery,
} from '@/entities/workflow/model/hooks/use-get-workflow-query'
import {
  useLocalWorkflow,
  useWorkflowStep,
  useWorkflowValidation,
} from '@/entities/workflow/model/local-workflow'
import { useFlowMetadata } from '@/entities/workflow/model/meta-workflow'
import { ValidationContext } from '@/features/workflow/validation/validation-context'
import type { ErrorResponse } from '@/shared/api/http-client'
import { Delay, useDebounce } from '@/shared/lib/hooks/use-debounce'
import i18n from '@/shared/lib/i18n'
import { initializePendo } from '@/shared/lib/pendo'
import { queryClient } from '@/shared/lib/query-client'
import { ErrorFullScreen } from '@/shared/ui/error-full-screen'
import { Canvas } from '@/widgets/canvas'
import { Header } from '@/widgets/header'

export const Route = createFileRoute('/_auth/project/$projectSlug/edit/$flowId')({
  component: Edit,
  errorComponent: ({ error }) =>
    ErrorFullScreen({
      code: (error as AxiosError<ErrorResponse>)?.response?.data.code,
    }),
  notFoundComponent: () => ErrorFullScreen({ code: 'common.errors.NOT_FOUND' }),
  loader: async ({ params }) => {
    try {
      const flowOptions = getWorkflowQueryOptions(params.flowId, false)
      const flow = await queryClient.ensureQueryData(flowOptions)

      if (!flow.id) throw Error(i18n.t('common.errors.NOT_FOUND'))
    } catch (_error) {
      throw notFound()
    }
  },
})

function Edit() {
  const debounce = useDebounce(Delay.AutoSaveWorkflow)
  const { actions: builderActions } = useBuilder()
  const { snapshot: localWorkflowSnapshot, store, setFlowId, setProjectSlug } = useLocalWorkflow()
  const { actions: validationActions } = useWorkflowValidation()
  const { data: user } = useGetUserQuery()
  const { loadFromWorkflow, snapshot: flowMeta } = useFlowMetadata()
  const { flowId, projectSlug } = Route.useParams()
  const { data: workflow } = useGetWorkflowQuery(flowId, false)
  const { setProcessStepsParams, processStepsOnLoad, processStepsOnSave } = useWorkflowStep()
  const { mutateAsync: editWorkflow } = useEditWorkflowMutation()

  async function saveFlow() {
    const steps = processStepsOnSave()

    await editWorkflow({
      flowId,
      body: { startStepId: getStartStepId(steps), steps },
    })
  }

  useEffect(() => {
    if (user) {
      initializePendo(user)
    }
  }, [user])

  useEffect(() => {
    setFlowId(flowId)
    setProjectSlug(projectSlug)
  }, [flowId, projectSlug])

  useEffect(() => {
    if (!workflow) return

    const { projectId, ownerId, steps } = workflow
    setProcessStepsParams({ projectId, ownerId })
    const metadata = loadFromWorkflow(workflow, false)
    const { interactivity } = metadata

    const validationContext = new ValidationContext(queryClient, workflow, metadata)
    validationActions.setValidationContext(validationContext)

    if (!steps.length) {
      store.steps = [createTriggerStep({ meta: { position: { x: 0, y: 0 } } })]
      return
    }

    store.steps = interactivity.interactive ? processStepsOnLoad(steps) : steps
  }, [workflow, store, loadFromWorkflow])

  const { interactivity } = flowMeta

  useEffect(() => {
    if (!workflow) return

    builderActions.updateFromWorkflow(localWorkflowSnapshot as unknown as Workflow)

    if (!interactivity.shouldValidate) return

    const cancel = debounce(async () => {
      const isValid = await validationActions.validateWorkflow(FlowValidationMode.Save)

      if (interactivity.interactive && isValid) void saveFlow()
    })

    return () => cancel()
  }, [
    builderActions,
    validationActions,
    localWorkflowSnapshot,
    debounce,
    workflow,
    interactivity.interactive,
    interactivity.shouldValidate,
  ])

  return (
    <div className="h-screen w-screen bg-gray-base">
      <Header />
      <ReactFlowProvider>
        <Canvas />
      </ReactFlowProvider>
    </div>
  )
}
