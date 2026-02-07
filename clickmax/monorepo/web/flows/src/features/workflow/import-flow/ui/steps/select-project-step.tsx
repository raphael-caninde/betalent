import { useState } from 'react'
import type { GetProjectItem } from '@/entities/project/model/project-helpers'
import { ProjectCheckmarkSelect } from '@/entities/project/ui/project-checkmark-select'
import { getImportInitialData } from '@/entities/workflow/lib/import/import-helpers'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

export function SelectProjectStep(props: ImportStepProps<'project'>) {
  const {
    setData,
    importStep,
    workflowActions: { setProcessStepsParams },
  } = useImportFlowStepData(props)

  const [selectedOption, setSelectedOption] = useState(importStep.data.projectId)

  function handleSelect(option: 'new' | GetProjectItem) {
    if (option === 'new') {
      setSelectedOption('new')
      setData(getImportInitialData('project'))
      return
    }

    setSelectedOption(option.id)
    setData({ projectId: option.id, projectSlug: option.slug })
    setProcessStepsParams({ projectId: option.id })
  }

  const { t } = useLocalTranslation('workflowFeatures.importFlow.project')

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 leading-5 tracking-tight">
        {t('title')}
      </p>

      <div className="flex h-full w-full flex-col gap-4">
        <ProjectCheckmarkSelect value={selectedOption} onValueChange={handleSelect} />
      </div>
    </div>
  )
}
