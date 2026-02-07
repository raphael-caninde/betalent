import { Button, Spinner } from '@clickmax/ui'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useFunnelVerifyTokenQuery } from '@/services/funnels/use-funnel-querys'
import { shareFunnelActions } from '@/store/ducks/share-funnel'
import Footer from '../../auth/footer'

export default function LoggedView() {
  const navigation = useNavigate()
  const { orgSlug } = useRouterHook()

  const params = useParams({ strict: false })
  const token = params?.token

  const { t: translations } = useTranslation()
  const t = translations('ImportFunnel', { returnObjects: true })

  const { data, isError, error } = useFunnelVerifyTokenQuery({ token })

  function handleImport() {
    shareFunnelActions.setToken(token)
    void navigation({ to: `/${orgSlug}/creator/funnels` })
  }

  useEffect(() => {
    if (isError) {
      shareFunnelActions.setError(error?.message)
      void navigation({ to: `/${orgSlug}/creator/funnels` })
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
    <div className="flex h-screen w-full flex-col justify-center">
      <div className="flex flex-1 flex-col justify-center sm:flex-row">
        <div className="relative hidden w-full max-w-[60%] overflow-hidden bg-[#1F2123] sm:block">
          <img
            className="-translate-x-1/2 absolute bottom-[43px] left-1/2 z-[1]"
            src="/images/import-funnel.webp"
            alt="Import Funnel"
            width={959.86}
            height={405.99}
          />
          <div className="-bottom-40 -translate-x-1/2 absolute left-1/2 z-0 h-[239px] w-[838px] rounded-full bg-[#000]/70 blur-[120px]" />
          <div className="-top-40 -translate-x-1/2 absolute left-1/2 z-0 h-[239px] w-[838px] rounded-full bg-[#000]/70 blur-[120px]" />

          <div className="z-[1] mx-6 my-6 flex flex-col gap-2 sm:mt-[114px] sm:mr-0 sm:mb-0 sm:ml-[65px] sm:gap-5">
            <h1 className="w-full max-w-[15ch] font-semibold text-[40px] text-slate-100 leading-[48px]">
              {t.title1} <span className="text-lime-300">{data?.funnelName}</span>
            </h1>

            <div className="flex flex-col gap-2">
              <p className="w-full max-w-[55ch] font-semibold text-lg text-slate-100 leading-snug">
                {t.description}
              </p>
              <p className="w-full max-w-[55ch] font-semibold text-lg text-slate-100 leading-snug">
                {t.description2}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center gap-10 p-10">
          <div className="flex flex-col items-center justify-center">
            <Icons.ClickmaxV2 width={122} height={28} className="mb-[59px]" />
            <div className="mb-[64px] flex h-full w-full flex-col items-center justify-center gap-6 px-12">
              <Button
                className="flex min-h-[48px] w-full max-w-full justify-center py-[14px] text-sm"
                data-cy="import-funnel"
                onClick={handleImport}
              >
                {t.import}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer className="justify-center sm:mt-0" />
    </div>
  )
}
