import { Button, Spinner } from '@clickmax/ui'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import useRouterHook from '@/hook/use-router'
import { useGetSharedFlowQuery } from '@/services/flows/use-flow-query'
import { shareWorkflowActions } from '@/store/ducks/share-flow'

export default function ImportSharedAutomation() {
  const navigation = useNavigate()
  const { orgSlug } = useRouterHook()

  const params = useParams({ strict: false })
  const sharedId = params?.sharedId

  const { t: translations } = useTranslation()
  const t = translations('ImportWorkflow', { returnObjects: true })

  const { data, isError, error } = useGetSharedFlowQuery({ shareId: sharedId })

  function handleImport() {
    shareWorkflowActions.setToken(sharedId)
    void navigation({ to: `/${orgSlug}/import/automation/edit/${data?.id}` })
  }

  useEffect(() => {
    if (isError) {
      shareWorkflowActions.setError(error?.message)
      void navigation({ to: `/${orgSlug}/creator/automations` })
    }
  }, [isError, navigation, error])

  if (!data) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5 border border-transparent p-6 backdrop-blur-[10px] [background:_linear-gradient(rgba(255,_255,_255,_0.48),_rgba(255,_255,_255,_0.48))_padding-box,_linear-gradient(180deg,_rgba(255,_255,_255,_0.48)_0%,_rgba(255,_255,_255,_0.00)_100%)_border-box] sm:rounded-3xl sm:p-10 md:w-[calc(100vw-200px)]">
      <div className="flex h-[360px] flex-row items-center px-8 sm:rounded-2xl sm:[background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <div className="min-h-[325px] w-full max-w-[60%] py-8">
          <div className="flex flex-col gap-2">
            <p className="font-bold text-black-base text-lg">
              {t.titleShared} [{data.category}]:
            </p>

            <h1 className="w-full font-bold text-[40px] text-black-base leading-[48px]">
              "{data?.name}"
            </h1>

            <p className="w-full font-medium text-gray-500 text-lg leading-snug">
              {data.goal ? data.goal : t.description}
            </p>

            <div className="my-4 h-[1px] w-full bg-slate-200" />

            <div className="flex gap-1.5 md:gap-4">
              <div className="relative flex max-h-fit min-h-10 w-16 items-center justify-center rounded-full bg-white p-2">
                <AvatarComponent
                  src={
                    data?.project?.imageIconUrl ||
                    data?.project?.imageCoverUrl ||
                    data?.project?.name[0] ||
                    ''
                  }
                  fallback={data?.project?.name[0] ?? ''}
                  delayMs={600}
                  fallbackClassName="text-white"
                  className="absolute left-1 flex max-h-8 min-h-8 min-w-8 max-w-8 items-center justify-center rounded-full border border-slate-300 bg-[#1C2024] font-bold text-lg uppercase"
                />
                <AvatarComponent
                  src={data?.owner?.imageUrl || ''}
                  fallback={data?.owner?.firstName[0] || ''}
                  delayMs={600}
                  className="absolute right-1 max-h-8 min-h-8 min-w-8 max-w-8 rounded-full border border-slate-300"
                />
              </div>
              <div className="flex flex-col">
                <p className="font-medium text-gray-500">Por</p>
                <div className="flex flex-row items-center justify-center">
                  <p className="font-bold text-black-base">{data?.owner.firstName}</p>
                  <div className="mx-3 h-2 w-2 rounded-full bg-gray-500" />
                  <p className="font-med1um text-gray-500">{data?.project.name}</p>
                </div>
              </div>
            </div>

            <div className="my-4 h-[1px] w-full bg-slate-200" />
          </div>
        </div>
        <img
          className="h-[80%] w-full object-cover"
          src={data.icon ? data.icon : '/images/import-workflow-v2.webp'}
          alt="Import Flow"
        />
      </div>

      <div className="flex flex-1 items-center justify-center">
        <div className="flex w-[40%] flex-col items-center gap-6 rounded-2xl bg-white px-8 py-8">
          <p className="font-bold text-black-base text-lg">{t.titleButton}</p>
          <Button
            className="w-full max-w-full justify-center py-[14px] text-sm"
            data-cy="import-funnel"
            onClick={handleImport}
          >
            {t.button}
          </Button>
        </div>
      </div>
    </div>
  )
}
