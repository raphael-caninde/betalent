import { Modal } from '@clickmax/ui'
import { Trans } from 'react-i18next'
import type { ImportFlowStepType } from '@/entities/workflow/lib/import/import-helpers'
import { getImportSummary } from '@/entities/workflow/lib/import/import-helpers'
import { cn } from '@/shared/lib/classnames'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'
import { ArrowLeft, CheckCircle } from '@/shared/ui/icons'

interface WelcomeCardProps {
  username: string
  sharedOwnerName: string
  flowName: string
}

export function WelcomeCard({ flowName, sharedOwnerName, username }: WelcomeCardProps) {
  const { t } = useLocalTranslation('entities.workflow.importFlow.welcomeCard')

  return (
    <div className="space-y-8 rounded-2xl bg-gray-base px-6 py-8">
      <Modal.Title className="text-base">{t('title', { username })}</Modal.Title>

      <Modal.Description>
        <Trans t={t} i18nKey="description_Trans" values={{ flowName, sharedOwnerName }} />
      </Modal.Description>
    </div>
  )
}

interface RequiredActionsProps {
  goBack(): void
  index: number
  totalSteps: number
}

export function RequiredActions({ goBack, index, totalSteps }: RequiredActionsProps) {
  return (
    <div className="flex w-full flex-col py-2">
      <div className="flex flex-row gap-1">
        <button type="button" onClick={goBack} className="mb-[26px]">
          <ArrowLeft className="stroke-[#989ea4]" />
        </button>
        <p className="text-[#989ea4] text-sm">Voltar</p>
      </div>

      <div className="flex w-full flex-row justify-between gap-2">
        {[...Array(totalSteps)].map((_, e) => {
          const isActive = e <= index

          return (
            <div key={e} className="flex w-full items-center gap-1.5">
              <div
                className={cn(
                  'h-2.5 w-full rounded-full',
                  isActive
                    ? 'bg-sky-400'
                    : 'bg-[repeating-linear-gradient(-45deg,_#80838D,_#80838D_1.5px,_transparent_1.5px,_transparent_4.5px)] opacity-15',
                )}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface ImportSummaryItemProps {
  importType: ImportFlowStepType
  configured?: boolean
}

export function ImportSummaryItem({ importType, configured }: ImportSummaryItemProps) {
  const summaryData = getImportSummary(importType)

  if (!summaryData) return null

  return (
    <div className="flex items-center gap-1 py-[13px] font-manrope text-xs tracking-tighter">
      <CheckCircle
        className={
          configured ? 'fill-[#B3FF53] stroke-primary-800' : 'fill-gray-100 stroke-gray-300'
        }
      />

      <span className="font-medium text-gray-900">{summaryData.description}</span>

      {!configured ? (
        <AppLink href={summaryData.path ?? ''} className="font-semibold text-primary-800">
          {summaryData.linkDisplay}
        </AppLink>
      ) : null}
    </div>
  )
}
