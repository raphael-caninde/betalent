import { InputField } from '@clickmax/ui'
import { useState } from 'react'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

export function NameStep({ index, type }: ImportStepProps<'name'>) {
  const { importStep, setData } = useImportFlowStepData({ index, type })

  const [name, setName] = useState(importStep.data)

  function handleChangeName(value: string) {
    setName(value)
    setData(value)
  }

  const { t } = useLocalTranslation('workflowFeatures.importFlow.name')

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('title')}</p>

      <div className="flex h-full flex-col items-start gap-4">
        <h2 className="font-semibold text-[#565c61]">{t('label')}</h2>

        <InputField
          placeholder={t('placeholder')}
          value={name}
          onChange={(e) => handleChangeName(e.target.value)}
        />
      </div>
    </div>
  )
}
