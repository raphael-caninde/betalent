import type { GetSharedFlow2xx } from '@clickmax/flows-sdk'
import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { shareWorkflowActions } from '@/store/ducks/share-flow'
import { openExceededModal } from '@/store/modals/open-modals'

interface ImportProps {
  data: GetSharedFlow2xx | undefined
  token: string
}

export default function ImportTemplateView({ data, token }: ImportProps) {
  const navigation = useNavigate()
  const { orgSlug } = useRouterHook()
  const { t: translations, i18n } = useTranslation()
  const { t: tCreateBy } = useTranslation(undefined, { keyPrefix: 'ImportWorkflow' })
  const t = translations('ImportWorkflow', { returnObjects: true })
  const { data: dataUser } = useUserQuery()

  function handleImport() {
    if (dataUser?.access?.features?.plan_type === 'freemium') {
      void openExceededModal()
      return
    }

    shareWorkflowActions.setToken(token)
    void navigation({ to: `/${orgSlug}/import/automation/edit/${data?.id}` })
  }

  return (
    <div className="flex w-full flex-row gap-5 border border-transparent p-6 sm:rounded-2xl sm:[background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
      <div className="flex w-[40%]">
        <div className="flex w-full flex-col gap-8">
          <div className="flex items-center gap-1.5 md:gap-4">
            <AvatarComponent
              src={data?.owner?.imageUrl ?? ''}
              fallback={data?.owner?.firstName ?? ''}
              delayMs={600}
              className="max-h-8 min-h-8 min-w-8 max-w-8 rounded-full"
            />

            <div className="flex flex-row font-medium text-base">
              <Trans
                t={tCreateBy}
                i18nKey="createBy"
                values={{
                  name: `${data?.owner.firstName || 'N/A'}`,
                }}
              />
            </div>
          </div>

          <div className="flex flex-col">
            <b className="text-lg">{t.objective}</b>
            <p className="w-full font-medium text-gray-500 text-sm leading-snug">
              {data?.goal ? data?.goal : t.description}
            </p>
          </div>

          <Button
            size="small"
            className="justify-center py-[14px] text-lg"
            data-cy="import-funnel"
            onClick={handleImport}
          >
            <div className="flex items-center gap-3 font-semibold">
              {t.button}
              <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                  <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
                </div>
              </div>
            </div>
          </Button>

          <div className="my-4 h-[1px] w-full bg-slate-200" />
          <div className="flex flex-col">
            <p className="font-bold text-black-base text-lg">{t.category}</p>
            <p>{data?.category}</p>
          </div>
        </div>
      </div>
      <div className="flex h-[60vh] w-[60%] overflow-hidden rounded-2xl bg-white">
        <iframe
          title="Workflow Editor"
          src={`${import.meta.env.VITE_FLOWS_BASE_URL}/viewer/${data?.id}?locale=${i18n.language}`}
          width="100%"
        />
      </div>
    </div>
  )
}
