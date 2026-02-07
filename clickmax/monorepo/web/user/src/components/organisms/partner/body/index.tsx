import { Button } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useGetProjectInfoQuery } from '@/services/affiliates/use-affiliates-query'
import { useGetSellerQuery } from '@/services/payments/use-payment-query'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { openBankDetailsModal } from '@/store/modals/open-modals'
import { CalculatePricing } from '../calculate-pricing'
import { Ranking } from '../ranking'
import { ReelsCarousel } from '../reels-carousel'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('WelcomePartner', { returnObjects: true })

  const [projectId, setProjectId] = useState<string | undefined>('')
  const { data: allProjectList } = useProjectsQuery()
  const { data: affiliatesData } = useGetProjectInfoQuery({
    id: projectId || '',
  })
  const { data: sellerData } = useGetSellerQuery()
  const { data } = useUserQuery()
  const profile = data

  const commission = 97 * 0.3 - 97 * 0.3 * 0.06

  const listVideos = [
    '84826d64-b743-4929-86a7-c6a423b8870e',
    '1310319c-e2a3-4dd5-8d21-3100e1bb6bb1',
  ]

  const [video, setVideo] = useState(listVideos[0])

  const hasSeller = !!sellerData

  useEffect(() => {
    if (allProjectList && allProjectList?.length > 0) {
      const projectInfo = allProjectList?.find(
        (item) => item.slug === profile?.profile.uxAssociatesProject?.slug,
      )?.id

      setProjectId(projectInfo)
    }
  }, [allProjectList, profile?.profile.uxAssociatesProject?.slug])

  function copyToClipboard(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        appToast.success({
          title: '',
          description: 'Link copiado com sucesso!',
        })
      })
      .catch((error) => {
        appToast.error({
          title: '',
          description: `Falha ao copiar link: ${error}`,
        })
      })
  }
  /* 
  if (isPendingProfile || isFetchingAffiliates) {
    return (
      <>
        <Skeleton.Table className='mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]' />
      </>
    )
  } */

  return (
    <section className="w-full max-w-[1450px] pr-[25px] pb-24 pl-[25px]">
      <head>
        <link
          rel="preload"
          href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/css/styles.css"
          as="style"
        />
        {listVideos?.map((item) => (
          <link
            key={Math.random()}
            rel="prerender"
            href={`https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=${item}`}
          />
        ))}
        <link
          rel="preload"
          href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/js/hls.js"
          as="script"
        />
        <link
          rel="preload"
          href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/js/plyr.polyfilled.min.js"
          as="script"
        />
        <link
          rel="preload"
          href="https://config.tv.pandavideo.com.br/vz-2cdebb25-226/1310319c-e2a3-4dd5-8d21-3100e1bb6bb1.json"
          as="fetch"
        />
        {listVideos?.map((item) => (
          <link
            key={Math.random()}
            rel="prerender"
            href={`https://config.tv.pandavideo.com.br/vz-2cdebb25-226/${item}.json`}
            as="fetch"
          />
        ))}
        <link
          rel="preload"
          href="https://config.tv.pandavideo.com.br/vz-2cdebb25-226/config.json"
          as="fetch"
        />
        <link
          rel="preload"
          href="https://b-vz-2cdebb25-226.tv.pandavideo.com.br/1310319c-e2a3-4dd5-8d21-3100e1bb6bb1/playlist.m3u8"
          as="fetch"
        />
        {listVideos?.map((item) => (
          <link
            key={Math.random()}
            rel="prerender"
            href={`https://b-vz-2cdebb25-226.tv.pandavideo.com.br/${item}/playlist.m3u8`}
            as="fetch"
          />
        ))}
        <link rel="dns-prefetch" href="https://b-vz-2cdebb25-226.tv.pandavideo.com.br" />
        <link rel="dns-prefetch" href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br" />
        <link rel="dns-prefetch" href="https://vz-2cdebb25-226.b-cdn.net" />
      </head>

      <section className="flex flex-col items-center pt-6 pb-14">
        <span className="text-center font-manrope font-medium text-[#494b4f] text-base leading-snug">
          {t.Hero.commissionMachine}
          <span className="font-semibold">
            {` ${profile?.profile.firstName} ${profile?.profile.lastName}`} 👋🏻
          </span>
        </span>
        <h2 className="my-[72px] w-full max-w-[30ch] text-center font-manrope font-semibold text-5xl text-[#363940] leading-tight">
          {t.Hero.title}
        </h2>
        <h3 className="w-full max-w-[80ch] text-center font-manrope font-medium text-[#717984] text-lg leading-tight">
          {t.Hero.subtitle}
        </h3>
        <div className="mt-12 flex h-10 w-10 items-center justify-center rounded-full bg-lime-300 text-[#1d0091]">
          <Icons.ArrowDown2 />
        </div>
      </section>

      <section className="mx-auto flex flex-col rounded-2xl bg-[#0e0e12] px-4 py-8 md:px-16">
        <span className="font-manrope font-semibold text-[#f0f2f8] text-xs uppercase leading-tight tracking-wide">
          Primeiro passo
        </span>

        <div className="mt-9 mb-16 flex items-end justify-between">
          <h2 className="w-full max-w-[33ch] font-manrope font-medium text-[#b7c2d2] text-[32px] leading-tight">
            Assista às aulas para utilizar o mecanismo invisível antes mesmo do evento começar
          </h2>
          <h3 className="w-full max-w-[49ch] font-manrope font-medium text-[#7a8696] text-sm leading-tight">
            É só dar play e vou te ensinar do zero até sua primeira venda. Só saia dessa página com
            dinheiro no bolso.
          </h3>
        </div>

        <div className="flex items-start gap-6">
          <div className="aspect-video h-auto w-full">
            <iframe
              width="998"
              height="561"
              className="h-full w-full rounded-lg"
              src={`https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=${video}`}
              title="Aula Curso"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="flex flex-col gap-6">
            {listVideos?.map((item) => (
              <button
                type="button"
                key={Math.random()}
                className={cn(
                  'relative h-[calc(100%/3)] flex-1 cursor-pointer rounded-md bg-transparent p-[2px]',
                  {
                    'bg-[url(/images/welcome-partner/bg-calculate.webp)] bg-cover bg-white':
                      item === video,
                  },
                )}
                onClick={() => setVideo(item)}
              >
                <img
                  className={cn('aspect-video w-[200px] rounded-md brightness-50', {
                    'brightness-100': item === video,
                  })}
                  src={`https://b-vz-2cdebb25-226.tv.pandavideo.com.br/${item}/thumbnail.jpg`}
                  alt="Thumbnail Curso"
                  width={200}
                  height={92}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section
        className="justify-items-stretchk grid grid-cols-[475px_auto_400px] grid-rows-[auto_auto_auto] gap-6 py-11"
        id="link-de-associado"
      >
        <div className="col-span-3 row-span-1 flex items-start gap-10 rounded-2xl bg-white px-16 py-8">
          <div className="flex flex-col">
            <span className="font-manrope font-semibold text-[#363940] text-xs uppercase leading-tight tracking-wide">
              {t.SecondStep.badge}
            </span>
            <h2 className="mt-6 mb-10 w-full max-w-[20ch] font-manrope font-medium text-[#494b4f] text-[32px] leading-tight">
              {t.SecondStep.title}
            </h2>
            <h3 className="w-full max-w-[49ch] font-manrope font-medium text-[#717984] text-sm leading-tight">
              {t.SecondStep.subtitle}
            </h3>
          </div>

          <div className="flex w-auto flex-1 flex-col items-center rounded-lg bg-[#f8f9fa] px-10 py-6">
            <div className="flex gap-1.5">
              <span className="w-full max-w-[22ch] rotate-[-3.50deg] text-right font-manrope font-normal text-[#7a8696] text-lg leading-tight">
                {t.SecondStep.text1}
              </span>
              <img
                className="mt-8 h-auto w-[80px]"
                src="/images/welcome-partner/illustration-arrow-bottom.webp"
                alt="Ilustração Arrow"
                width={80}
                height={53}
              />
            </div>

            <div className="mt-1.5 mb-3.5 flex w-full max-w-[520px] items-center justify-center rounded-full bg-[#e8ebf1] px-6 py-3 font-manrope">
              <span
                className={cn('font-manrope font-medium text-[#4457ff] text-lg leading-tight', {
                  'blur-sm': !hasSeller,
                })}
              >
                {hasSeller
                  ? affiliatesData?.funnelsLinks?.[0]?.link
                  : `${(affiliatesData?.funnelsLinks?.[0]?.link ?? 'https://clickmax.io/associados')?.split(/(?<!\/)\/(?!\/)/)[0]}/******`}
              </span>
            </div>
            <Button
              className="bg-[#b3ff53] text-[#350fc9]"
              size="large"
              onClick={() =>
                hasSeller
                  ? copyToClipboard(affiliatesData?.funnelsLinks?.[0]?.link || '')
                  : void openBankDetailsModal()
              }
            >
              {t.All.copyLink}
            </Button>
          </div>
        </div>

        <CalculatePricing commission={commission} />

        <div className="col-span-2 row-span-1 flex flex-col gap-14 rounded-2xl bg-white px-16 py-8">
          <span className="font-manrope font-semibold text-[#494b4f] text-xs uppercase leading-tight tracking-wide">
            {t.SecondStep.text4}
          </span>

          <h2 className="font-manrope font-medium text-[#494b4f] text-[32px] leading-tight">
            {t.SecondStep.text5}
          </h2>
        </div>

        <div className="col-span-1 row-span-1 flex flex-col gap-14 rounded-2xl bg-white px-16 py-8">
          <p className="font-manrope font-medium text-[#717984] text-xl leading-tight">
            {t.SecondStep.text6}
          </p>
        </div>

        <div className="col-span-1 row-span-1 flex flex-col gap-6 rounded-2xl bg-white px-16 py-8">
          <span className="font-bold font-manrope text-[#717984] text-base leading-snug">
            {t.SecondStep.text7}
          </span>
          <p className="font-manrope font-medium text-[#717984] text-base leading-tight">
            {t.SecondStep.text8}
          </p>
        </div>
      </section>

      <section className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-[#16161e] to-[#0e0e12] py-8">
        <div className="flex w-full flex-col px-16">
          <span className="font-manrope font-semibold text-[#b7c2d2] text-xs uppercase leading-tight tracking-wide">
            {t.LinkDisclosure.badge}
          </span>

          <div className="my-14 flex items-end justify-between">
            <h2 className="w-full max-w-[33ch] font-manrope font-medium text-[#b7c2d2] text-[32px] leading-tight">
              {t.LinkDisclosure.title}
            </h2>
            <h3 className="w-full max-w-[40ch] font-manrope font-medium text-[#b7c2d2] text-lg leading-tight">
              {t.LinkDisclosure.subtitle}
            </h3>
          </div>
        </div>

        <div className="w-full overflow-hidden">
          <ReelsCarousel />
        </div>

        <a
          className="my-16"
          href="https://drive.google.com/drive/folders/16YYQ8Kqp7qjKkWGUHh98T0n8hAQomwIv?usp=share_link"
          target="_blank"
          rel="noreferrer"
        >
          <Button className="bg-[#b3ff53] text-[#350fc9]" size="large">
            {t.LinkDisclosure.action}
          </Button>
        </a>

        <div className="flex w-full items-stretch gap-6 px-16">
          <div className="flex flex-1 flex-col items-center rounded-2xl bg-gradient-to-b from-[#161a22] to-[#0f0f13] px-6 py-11">
            <span className="text-center font-manrope font-semibold text-3xl text-[#707883] leading-relaxed">
              01
            </span>

            <span className="mt-9 text-center font-bold font-manrope text-base text-white leading-snug">
              {t.LinkDisclosure.Step1.title}
            </span>

            <span className="mt-2 mb-14 w-full max-w-[41ch] text-center font-bold font-manrope text-[#bdbdbd] text-base leading-snug">
              {t.LinkDisclosure.Step1.subtitle}
            </span>

            <a href="#link-de-associado">
              <Button className="bg-[#b3ff53] text-[#350fc9]" size="large">
                {t.LinkDisclosure.Step1.action}
              </Button>
            </a>
          </div>

          <div className="flex flex-1 flex-col items-center rounded-2xl bg-gradient-to-b from-[#161a22] to-[#0f0f13] px-6 py-11">
            <span className="text-center font-manrope font-semibold text-3xl text-[#707883] leading-relaxed">
              02
            </span>

            <span className="mt-9 text-center font-bold font-manrope text-base text-white leading-snug">
              {t.LinkDisclosure.Step2.title}
            </span>

            <span className="mt-2 mb-14 w-full max-w-[30ch] text-center font-bold font-manrope text-[#bdbdbd] text-base leading-snug">
              {t.LinkDisclosure.Step2.subtitle}
            </span>

            <Link
              to="https://drive.google.com/drive/folders/16YYQ8Kqp7qjKkWGUHh98T0n8hAQomwIv?usp=share_link"
              target="_blank"
            >
              <Button className="bg-[#b3ff53] text-[#350fc9]" size="large">
                {t.LinkDisclosure.Step2.action}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-9 flex flex-col items-center rounded-2xl bg-[#f0f2f8] px-16 py-8">
        <span className="text-center font-manrope font-medium text-[#717984] text-xs uppercase leading-tight">
          {t.BoostSales.badge}
        </span>

        <h2 className="mt-7 mb-12 text-center font-manrope font-medium text-[#494b4f] text-[32px] leading-tight">
          {t.BoostSales.title1}
          <br />
          {t.BoostSales.title2}
        </h2>

        <h3 className="w-full max-w-[58ch] text-center font-manrope font-normal text-[#717984] text-lg leading-tight">
          {t.BoostSales.subtitle}
        </h3>

        <img
          className="my-16 h-auto w-full"
          src="/images/welcome-partner/funnel-clickmax.webp"
          alt="Imagem de um funil montado no clickmax"
          width={1119}
          height={185}
        />

        <a href="#link-de-associado">
          <Button className="bg-[#b3ff53] text-[#350fc9]" size="large">
            {t.BoostSales.action}
          </Button>
        </a>
      </section>

      <Ranking />
    </section>
  )
}
