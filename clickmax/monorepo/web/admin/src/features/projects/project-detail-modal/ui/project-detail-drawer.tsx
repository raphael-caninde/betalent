/* eslint-disable boundaries/element-types */

import type {
  GetProjectDetails2xxMainOffer,
  GetProjectDetails2xxProjectContent,
} from '@clickmax/admin-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useRef, useState } from 'react'
import { useListProjectDetailsQuery } from '@/entities/projects/model/use-list-project-query'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { cn } from '@/shared/lib/classnames'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { ProductStatusModerationDetail } from '@/shared/ui/product-status-moderation-detail'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { ActionButtonBar } from './action-button-bar'
import { CommissionsCard } from './commissions-card'
import { InfoCard } from './info-card'
import { ModerationProjectDescriptionModal } from './moderation-project-description-modal'
import { ModerationProjectFinishModal } from './moderation-project-finish-modal'
import { ModerationProjectSteps, Step } from './moderation-project-steps'
import { ModerationProjectSuccessModal } from './moderation-project-success-modal'

export const ProjectDetailDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const sheetContentRef = useRef<HTMLDivElement | null>(null)

  const {
    snapshot: { projectSelectedId, projects },
  } = useModeration()

  const { data } = useListProjectDetailsQuery({ id: projectSelectedId })

  const [step, setStep] = useState('project-information')

  const changeStep = (newStep: string) => {
    setStep(newStep)
  }

  useEffect(() => {
    if (sheetContentRef.current) {
      sheetContentRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [projectSelectedId])

  const contentFields: {
    key: keyof GetProjectDetails2xxProjectContent
    label: string
  }[] = [
    { key: 'products', label: 'Produtos' },
    { key: 'pages', label: 'Páginas de vendas' },
    { key: 'funnels', label: 'Funis' },
    { key: 'flows', label: 'Fluxos' },
    { key: 'cloakers', label: 'Cloakers' },
  ]

  const offers = data?.mainOffer || data?.otherOffers ? [data.mainOffer, ...data.otherOffers] : []

  const finishModerationProject = step === 'moderation-project-finish' && projects.length === 0

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent
        ref={sheetContentRef}
        side="right"
        className="flex h-full min-w-[900px] flex-col items-start justify-start rounded-none bg-[#fff]"
      >
        <SheetHeader className="w-full gap-2 border-gray-300 border-b pb-6 text-[32px]">
          <p className="font-medium text-[13px] text-gray-900">Título do projeto</p>
          <SheetTitle className="text-gray-900">{data?.project?.name}</SheetTitle>
        </SheetHeader>
        <ModerationProjectSteps className="relative w-full pt-10 pb-20">
          <Step stepNumber={1} title="Analise a informação de descrição feita pelo produtor">
            <div className="flex items-center gap-2 pb-10">
              {!data?.owner?.imageUrl ? (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black-base text-sm text-white">
                  <p className="font-bold text-lg text-white">{data?.owner?.name[0]}</p>
                </div>
              ) : (
                <img
                  src={data?.owner?.imageUrl}
                  alt={data?.owner?.name}
                  className="h-10 w-10 rounded-full"
                />
              )}
              <p>{data?.owner.name}</p>
            </div>
            <div
              className={cn(
                'flex w-full gap-[99px]',
                !data?.owner?.about && 'justify-center gap-0',
              )}
            >
              <p className="max-w-[415px] font-medium text-gray-600 text-sm">
                {data?.owner?.about}
              </p>
              <div className="flex w-full max-w-[207px] flex-col gap-2">
                <ProductStatusModerationDetail
                  owner="Projetos"
                  approved={data?.owner?.approvedProjects ?? 0}
                  refused={data?.owner?.refusedProjects ?? 0}
                  pending={data?.owner?.pendingProjects ?? 0}
                  archived={-1}
                />
              </div>
            </div>
          </Step>
          <Step
            stepNumber={2}
            title="Analise as informação do projeto (foto, descrições e valores)"
          >
            <div className="flex w-full flex-col items-center justify-center">
              <img
                className="h-[360px] w-[342px] rounded-2xl"
                src={
                  data?.project?.thumbnail
                    ? data?.project?.thumbnail
                    : '/assets/images/projects/clickmax.png'
                }
                alt={data?.project?.name}
              />
              <div className="mt-8">
                <CommissionsCard offers={offers as GetProjectDetails2xxMainOffer[]} />
              </div>
              <div className="flex flex-col gap-8 pt-8">
                <div className="flex flex-col gap-4">
                  <p className="font-semibold text-gray-900 text-sm">Regra de comissionamento:</p>
                  <div className="flex max-w-max items-center justify-center rounded-full bg-gray-200 px-2 py-1 font-semibold text-[9px] text-gray-700">
                    {data?.commissioningRule}
                  </div>
                </div>
                <InfoCard title="Produtos disponíveis no projeto">
                  <ul className="flex list-disc flex-col gap-4 pl-5 font-medium text-gray-900 text-sm capitalize">
                    {offers?.map((offer, index) => (
                      <li key={index}>{offer?.name}</li>
                    ))}
                  </ul>
                </InfoCard>

                <InfoCard title="Conteúdo do projeto">
                  <ul className="flex list-disc flex-col gap-4 pl-5 font-medium text-gray-900 text-sm">
                    {data?.project?.content &&
                      contentFields.map(
                        (field) =>
                          Boolean(data?.project?.content?.[field.key]) && (
                            <li key={field.key}>{field.label}</li>
                          ),
                      )}
                  </ul>
                </InfoCard>
                <InfoCard title="Sobre o projeto:">
                  <p className="font-medium text-black-base text-sm">
                    {data?.project?.description}
                  </p>
                </InfoCard>
              </div>
            </div>
          </Step>
        </ModerationProjectSteps>
        <div className="-ml-8 fixed bottom-0 w-full bg-white py-5">
          <div className="max-w-[900px]">
            <ActionButtonBar changeStep={changeStep} id={projectSelectedId} />
          </div>
        </div>
      </SheetContent>
      {finishModerationProject ? <ModerationProjectFinishModal changeStep={changeStep} /> : null}
      {step === 'moderation-project-blocked-refused' ? (
        <ModerationProjectDescriptionModal
          changeStep={changeStep}
          projectName={data?.project?.name}
        />
      ) : null}
      {step === 'moderation-project-success' ? (
        <ModerationProjectSuccessModal changeStep={changeStep} />
      ) : null}
    </Sheet>
  )
})
