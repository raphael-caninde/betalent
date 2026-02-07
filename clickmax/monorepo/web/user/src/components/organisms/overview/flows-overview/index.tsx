import { BadgeIcon, Button } from '@clickmax/ui'
import { HandPointing, TreeStructure } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import { useGetFlowsOverviewQuery } from '@/services/crm/use-crm-query'

export function FlowsOverview() {
  const { t: translations } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { projectSlug, orgSlug } = useRouterHook()
  const { data: dataFlowsOverview } = useGetFlowsOverviewQuery({ projectSlug })
  const columns = [
    {
      label: 'Automação',
      column: 'Automação',
    },
    {
      label: 'Execuções',
      column: 'Execuções',
      className: 'min-w-[108px] w-[108px]',
    },
  ]

  const rows = (dataFlowsOverview?.topFlows || [])
    ?.filter((flow) => flow.executions > 0)
    .sort((a, b) => b.executions - a.executions)
    .map((flow) => [
      {
        item: (
          <p className="test-nowrap flex truncate text-end font-semibold text-[#1F2123]">
            {flow?.name}
          </p>
        ),
        className: '',
        noLink: true,
      },
      {
        item: <p className="flex truncate text-nowrap text-end">{flow?.executions}</p>,
        className: 'min-w-[108px] w-[108px]',
        noLink: true,
      },
    ])

  // TODO: quando for voltar com o funnels-overview, colocar novamente ml-auto e max-w-[639px]

  return (
    <div className="flex h-full w-full flex-col gap-8 rounded-2xl bg-[#F9F9FB] p-4 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm sm:p-6">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center sm:gap-0">
        <div className="flex items-center gap-4">
          <div className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
            <TreeStructure className="h-4 w-4 text-[#D4FF00]" />
          </div>

          <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-lg">
            {t.General.messageFlows}
          </span>
        </div>

        <Button size="small" asChild className="mt-auto hidden items-center gap-3 sm:flex">
          <Link to={`/${orgSlug}/creator/automations`}>
            <span className="mx-auto flex-1 text-center">{t.General.newFlow}</span>
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
        <div className="flex h-full w-full items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <div className="flex flex-1 flex-col gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
              {dataFlowsOverview?.activeFlows || 0}
            </span>
            <span className="font-inter font-normal text-[#80838D] text-xs">
              {t.General.activeFlows}
            </span>
          </div>

          <BadgeIcon>
            <TreeStructure />
          </BadgeIcon>
        </div>

        <div className="flex h-full w-full items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <div className="flex flex-1 flex-col gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
              {dataFlowsOverview?.totalExecutions || 0}
            </span>
            <span className="font-inter font-normal text-[#80838D] text-xs">
              {t.General.executions}
            </span>
          </div>

          <BadgeIcon>
            <HandPointing />
          </BadgeIcon>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <span className="font-bold font-plus-jakarta-sans text-[#1C2024] text-base">
          {t.General.highestNumberOfExecutions}
        </span>

        {dataFlowsOverview?.topFlows?.length ? (
          <TablePrimitive columns={columns} rows={rows} />
        ) : (
          <EmptyState title={t.General.flowsOverviewNotFound} showImage={false}>
            <Button
              size="small"
              variant="outlined"
              asChild
              className="mt-auto flex w-full max-w-full items-center gap-3 sm:max-w-max"
            >
              <Link to={`/${orgSlug}/creator/automations`}>
                <span className="mx-auto flex-1 text-center">{t.General.newFlow}</span>
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                    <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                  </div>
                </div>
              </Link>
            </Button>
          </EmptyState>
        )}
      </div>
    </div>
  )
}
