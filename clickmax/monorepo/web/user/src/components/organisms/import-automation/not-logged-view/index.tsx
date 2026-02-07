import { Button, Spinner } from '@clickmax/ui'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import Icons from '@/components/atoms/icons'
import { useGetSharedFlowQuery } from '@/services/flows/use-flow-query'
import Footer from '../../auth/footer'
import LoginForm from '../../login-form'

function InvalidLink() {
  const navigation = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('ImportWorkflow.InvalidLink', { returnObjects: true })

  return (
    <div className="flex h-screen w-full flex-col justify-center">
      <div className="flex flex-1 flex-col justify-center sm:flex-row">
        <div className="relative hidden w-full max-w-[60%] overflow-hidden bg-[#1F2123] sm:block">
          <img
            className="-translate-x-1/2 absolute bottom-[43px] left-1/2 z-[1]"
            src="/images/import-workflow.webp"
            alt="Import Flow"
            width={959.86}
            height={405.99}
          />
          <div className="-bottom-40 -translate-x-1/2 absolute left-1/2 z-0 h-[239px] w-[838px] rounded-full bg-[#000]/70 blur-[120px]" />
          <div className="-top-40 -translate-x-1/2 absolute left-1/2 z-0 h-[239px] w-[838px] rounded-full bg-[#000]/70 blur-[120px]" />

          <div className="z-[1] mx-6 my-6 flex flex-col gap-2 sm:mt-[114px] sm:mr-0 sm:mb-0 sm:ml-[65px] sm:gap-5">
            <h1 className="w-full max-w-[20ch] font-semibold text-[40px] text-slate-100 leading-[48px]">
              {t.title}
            </h1>

            <p className="w-full max-w-[55ch] font-semibold text-lg text-slate-100 leading-tight">
              {t.description}
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-10 p-10">
          <Icons.ClickmaxV2 className="w-[150px]" />

          <Button
            className="flex min-h-[48px] w-full justify-center py-[14px] text-sm"
            onClick={() => {
              void navigation({ to: '/login' })
            }}
          >
            {t.back}
          </Button>
        </div>
      </div>

      <Footer className="justify-center sm:mt-0" />
    </div>
  )
}

export default function NotLoggedView() {
  const params = useParams({ strict: false })
  const sharedId = params?.sharedId

  const { t: translations } = useTranslation()
  const t = translations('ImportWorkflow', { returnObjects: true })

  const { data, isError, isLoading } = useGetSharedFlowQuery({ shareId: sharedId })

  if (isError) return <InvalidLink />

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-12">
      <Icons.ClickmaxV2 className="w-[150px]" />
      <div className="flex w-full flex-row gap-6">
        <div className="flex flex-1 flex-col items-center px-8 sm:rounded-2xl sm:[background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
          <div className="min-h-[325px] w-full py-8">
            <div className="flex flex-col gap-2">
              <p className="font-bold text-black-base text-lg">
                {t.titleShared} [{data?.category || 'N/A'}]:
              </p>

              <h1 className="w-full font-bold text-[40px] text-black-base leading-[48px]">
                "{data?.name || 'N/A'}"
              </h1>

              <p className="w-full font-medium text-gray-500 text-lg leading-snug">
                {data?.goal ? data.goal : t.description}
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
                    <p className="font-bold text-black-base">{data?.owner.firstName || 'N/A'}</p>
                    <div className="mx-3 h-2 w-2 rounded-full bg-gray-500" />
                    <p className="font-med1um text-gray-500">{data?.project.name || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="my-4 h-[1px] w-full bg-slate-200" />
            </div>
          </div>
          <img
            className="w-full rounded-2xl object-cover"
            src={data?.icon ? data.icon : '/images/import-workflow-v2.webp'}
            alt="Import Flow"
          />
        </div>

        <div className="items-center justify-center rounded-2xl border border-white border-solid bg-[#F1F3F4] p-6 shadow-base">
          <div className="flex w-full max-w-[480px] flex-col flex-wrap gap-8 rounded-2xl border border-white border-solid bg-[#fbfafc] px-6 py-8 shadow-base">
            <div className="flex flex-col gap-3">
              <h2 className="font-bold text-black-base text-lg">{t.CreateAccount.title}</h2>
              <p className="text-center font-medium text-gray-500 text-sm">
                {t.CreateAccount.subtitle}
              </p>
            </div>
            <Button asChild className="max-w-full py-4">
              <a
                href="https://clickmax.io/#plans"
                target="blank"
                className="cm-btn cm-btn-large color-primary max-w-full py-4"
              >
                {t.CreateAccount.button}
              </a>
            </Button>
          </div>
          <LoginForm />
        </div>
      </div>

      <Footer className="justify-center sm:mt-0" />
    </div>
  )
}
