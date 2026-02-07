'use client'

import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import Image from 'next/image'
import Link from 'next/link'
import Head from 'next/head'

import { Icons as IconsAtoms, Skeleton } from '@/components/atoms'
import { ModalBankDetails } from '../ModalBankDetails'
import { CalculatePricing } from '../CalculatePricing'
import { globalActions, globalStore } from '@/store'
import { ReelsCarousel } from '../ReelsCarousel'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import { Ranking } from '../Ranking'

const listVideos = [
  '84826d64-b743-4929-86a7-c6a423b8870e',
  '1310319c-e2a3-4dd5-8d21-3100e1bb6bb1',
]

export default function Body () {
  const t = useTranslations('WelcomePartner')

  const {
    user,
    seller,
    affiliates,
    project,
  } = useSnapshot(globalStore)

  const { showSeller: { data: sellerData } } = seller
  const { isLoading, profile } = user
  const { showImportedProjectInfo: { data: affiliatesData } } = affiliates

  const commission = (97 * 0.3) - ((97 * 0.3) * 0.06)

  const [video, setVideo] = useState(listVideos[0])

  const hasSeller = !!sellerData

  const [projectId, setProjectId] = useState('')

  useEffect(() => {
    globalActions.project.allProjectList()
  }, [])

  useEffect(() => {
    if (project?.allProjectList?.data && project?.allProjectList?.data.length > 0) {
      const projectInfo = project?.allProjectList?.data?.find(item => item.slug === profile?.uxAssociatesProject)?.id

      setProjectId(projectInfo)
    }
  }, [project?.allProjectList?.data])

  useEffect(() => {
    if (projectId) {
      globalActions.affiliates.showImportedProjectInfo({ id: projectId })
    }
  }, [projectId])

  useEffect(() => {
    globalActions.seller.getSeller()
    globalActions.affiliates.getRanking()
  }, [])

  function copyToClipboard (text) {
    navigator.clipboard.writeText(text)
      .then(() => {
        globalActions.toast.open({
          description: 'Link copiado com sucesso!',
          type: 'success',
        })
      })
      .catch((error) => {
        globalActions.toast.open({
          description: `Falha ao copiar link: ${error}`,
          type: 'error',
        })
      })
  }

  if (isLoading || affiliates.showImportedProjectInfo.firstLoading) {
    return (
      <>
        <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
      </>
    )
  }

  return (
    <>
      <Head>
        <link rel="preload" href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/css/styles.css" as="style" />
        {listVideos?.map(item => (
          <link key={Math.random()} rel="prerender" href={`https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=${item}`} />
        ))}
        <link rel="preload" href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/js/hls.js" as="script" />
        <link rel="preload" href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/js/plyr.polyfilled.min.js" as="script" />
        <link rel="preload" href="https://config.tv.pandavideo.com.br/vz-2cdebb25-226/1310319c-e2a3-4dd5-8d21-3100e1bb6bb1.json" as="fetch" />
        {listVideos?.map(item => (
          <link key={Math.random()} rel="prerender" href={`https://config.tv.pandavideo.com.br/vz-2cdebb25-226/${item}.json`} as="fetch" />
        ))}
        <link rel="preload" href="https://config.tv.pandavideo.com.br/vz-2cdebb25-226/config.json" as="fetch" />
        <link rel="preload" href="https://b-vz-2cdebb25-226.tv.pandavideo.com.br/1310319c-e2a3-4dd5-8d21-3100e1bb6bb1/playlist.m3u8" as="fetch" />
        {listVideos?.map(item => (
          <link key={Math.random()} rel="prerender" href={`https://b-vz-2cdebb25-226.tv.pandavideo.com.br/${item}/playlist.m3u8`} as="fetch" />
        ))}
        <link rel="dns-prefetch" href="https://b-vz-2cdebb25-226.tv.pandavideo.com.br" />
        <link rel="dns-prefetch" href="https://player-vz-2cdebb25-226.tv.pandavideo.com.br" />
        <link rel="dns-prefetch" href="https://vz-2cdebb25-226.b-cdn.net" />
      </Head>

      <section className='flex flex-col items-center pt-6 pb-14'>
        <span className='text-center text-[#494b4f] text-base font-medium font-manrope leading-snug'>
          {t('Hero.commissionMachine')}
          <span className='font-semibold'>{` ${profile?.firstName} ${profile?.lastName}`} 👋🏻</span>
        </span>
        <h2 className='text-center text-[#363940] text-5xl font-semibold font-manrope leading-tight max-w-[30ch] w-full my-[72px]'>
          {t('Hero.title')}
        </h2>
        <h3 className='text-center text-[#717984] text-lg font-medium font-manrope leading-tight max-w-[80ch] w-full'>
          {t('Hero.subtitle')}
        </h3>
        <div className='flex justify-center items-center text-[#1d0091] h-10 w-10 bg-lime-300 rounded-full mt-12'>
          <IconsAtoms.ArrowDown2 />
        </div>
      </section>

      <section className='flex flex-col px-16 py-8 bg-[#0e0e12] rounded-2xl'>
        <span className='text-[#f0f2f8] text-xs font-semibold font-manrope uppercase leading-tight tracking-wide'>
          Primeiro passo
        </span>

        <div className='flex justify-between items-end mt-9 mb-16'>
          <h2 className='text-[#b7c2d2] text-[32px] font-medium font-manrope leading-tight max-w-[33ch] w-full'>
            Assista às aulas para utilizar o mecanismo invisível antes mesmo do evento começar
          </h2>
          <h3 className='text-[#7a8696] text-sm font-medium font-manrope leading-tight max-w-[49ch] w-full'>
            É só dar play e vou te ensinar do zero até sua primeira venda. Só saia dessa página com dinheiro no bolso.
          </h3>
        </div>

        <div className='flex items-start gap-6'>
          <div className='aspect-video w-full h-auto'>
            <iframe
              width='998'
              height='561'
              className='w-full h-full rounded-lg'
              src={`https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=${video}`}
              title='Aula Curso'
              frameBorder='0'
              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
              referrerPolicy='strict-origin-when-cross-origin'
              allowFullScreen
            />
          </div>
          <div className="flex flex-col gap-6">
            {listVideos?.map(item => (
              <div
                key={Math.random()}
                className={cn('relative flex-1 h-[calc(100%/3)] bg-transparent p-[2px] rounded-md cursor-pointer', {
                  'bg-white bg-[url(/images/welcome-partner/bg-calculate.webp)] bg-cover': item === video,
                })}
                onClick={() => setVideo(item)}
              >
                <img
                  className={cn('aspect-video w-[200px] rounded-md brightness-50', {
                    'brightness-100':
                      item === video,
                  })}
                  src={`https://b-vz-2cdebb25-226.tv.pandavideo.com.br/${item}/thumbnail.jpg`}
                  alt="Thumbnail Curso"
                  width={200}
                  height={92}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='grid grid-cols-[475px_auto_400px] grid-rows-[auto_auto_auto] justify-items-stretchk gap-6 py-11' id='link-de-associado'>
        <div className='col-span-3 row-span-1 flex items-start gap-10 px-16 py-8 bg-white rounded-2xl'>
          <div className='flex flex-col'>
            <span className='text-[#363940] text-xs font-semibold font-manrope uppercase leading-tight tracking-wide'>
              {t('SecondStep.badge')}
            </span>
            <h2 className='text-[#494b4f] text-[32px] font-medium font-manrope leading-tight max-w-[20ch] w-full mt-6 mb-10'>
              {t('SecondStep.title')}
            </h2>
            <h3 className='text-[#717984] text-sm font-medium font-manrope leading-tight max-w-[49ch] w-full'>
              {t('SecondStep.subtitle')}
            </h3>
          </div>

          <div className='flex-1 flex flex-col items-center bg-[#f8f9fa] rounded-lg py-6 px-10 w-auto'>
            <div className='flex gap-1.5'>
              <span className='rotate-[-3.50deg] text-right text-[#7a8696] text-lg font-normal font-manrope leading-tight max-w-[22ch] w-full'>
                {t('SecondStep.text1')}
              </span>
              <Image className='w-[80px] h-auto mt-8' src='/images/welcome-partner/illustration-arrow-bottom.webp' alt='Ilustração Arrow' width={80} height={53} />
            </div>

            <div className='max-w-[520px] w-full px-6 py-3 bg-[#e8ebf1] rounded-full font-manrope flex items-center justify-center mt-1.5 mb-3.5'>
              <span
                className={cn(
                  'text-[#4457ff] text-lg font-medium font-manrope leading-tight',
                  {
                    'blur-sm': !hasSeller,
                  },
                )}
                >
                {hasSeller ? affiliatesData?.funnelsLinks?.[0]?.link : `${(affiliatesData?.funnelsLinks?.[0]?.link ?? 'https://clickmax.io/associados')?.split(/(?<!\/)\/(?!\/)/)[0]}/******`}
              </span>
            </div>
            <Button
              className='bg-[#b3ff53] text-[#350fc9]'
              size='large'
              onClick={() => hasSeller ? copyToClipboard(affiliatesData?.funnelsLinks?.[0]?.link) : globalActions.modal.open({ id: Modals.NOT_SELLER })}
            >
              {t('All.copyLink')}
            </Button>

          </div>
        </div>

        <CalculatePricing commission={commission} />

        <div className='col-span-2 row-span-1 flex flex-col gap-14 px-16 py-8 bg-white rounded-2xl'>
          <span className='text-[#494b4f] text-xs font-semibold font-manrope uppercase leading-tight tracking-wide'>
            {t('SecondStep.text4')}
          </span>

          <h2 className='text-[#494b4f] text-[32px] font-medium font-manrope leading-tight'>
            {t('SecondStep.text5')}
          </h2>
        </div>

        <div className='col-span-1 row-span-1 flex flex-col gap-14 px-16 py-8 bg-white rounded-2xl'>
          <p className='text-[#717984] text-xl font-medium font-manrope leading-tight'>
            {t('SecondStep.text6')}
          </p>
        </div>

        <div className='col-span-1 row-span-1 flex flex-col gap-6 px-16 py-8 bg-white rounded-2xl'>
          <span className='text-[#717984] text-base font-bold font-manrope leading-snug'>
            {t('SecondStep.text7')}
          </span>
          <p className='text-[#717984] text-base font-medium font-manrope leading-tight'>
            {t('SecondStep.text8')}
          </p>
        </div>
      </section>

      <section className='flex flex-col items-center py-8 bg-gradient-to-b from-[#16161e] to-[#0e0e12] rounded-2xl'>
        <div className='flex flex-col px-16 w-full'>
          <span className='text-[#b7c2d2] text-xs font-semibold font-manrope uppercase leading-tight tracking-wide'>
            {t('LinkDisclosure.badge')}
          </span>

          <div className='flex justify-between items-end my-14'>
            <h2 className='text-[#b7c2d2] text-[32px] font-medium font-manrope leading-tight max-w-[33ch] w-full'>
              {t('LinkDisclosure.title')}
            </h2>
            <h3 className='text-[#b7c2d2] text-lg font-medium font-manrope leading-tight max-w-[40ch] w-full'>
              {t('LinkDisclosure.subtitle')}
            </h3>
          </div>
        </div>

        <div className='overflow-hidden w-full'>
          <ReelsCarousel />
        </div>

        <Link className='my-16' href='https://drive.google.com/drive/folders/16YYQ8Kqp7qjKkWGUHh98T0n8hAQomwIv?usp=share_link' target='_blank'>
          <Button className='bg-[#b3ff53] text-[#350fc9]' size='large'>
            {t('LinkDisclosure.action')}
          </Button>
        </Link>

        <div className='flex items-stretch gap-6 px-16 w-full'>
          <div className='flex-1 flex flex-col items-center bg-gradient-to-b from-[#161a22] to-[#0f0f13] rounded-2xl py-11 px-6'>
            <span className='text-center text-[#707883] text-3xl font-semibold font-manrope leading-relaxed'>
              01
            </span>

            <span className='text-center text-white text-base font-bold font-manrope leading-snug mt-9'>
              {t('LinkDisclosure.Step1.title')}
            </span>

            <span className='text-center text-[#bdbdbd] text-base font-bold font-manrope leading-snug mt-2 mb-14 max-w-[41ch] w-full'>
              {t('LinkDisclosure.Step1.subtitle')}
            </span>

            <a href='#link-de-associado'>
              <Button className='bg-[#b3ff53] text-[#350fc9]' size='large'>
                {t('LinkDisclosure.Step1.action')}
              </Button>
            </a>
          </div>

          <div className='flex-1 flex flex-col items-center bg-gradient-to-b from-[#161a22] to-[#0f0f13] rounded-2xl py-11 px-6'>
            <span className='text-center text-[#707883] text-3xl font-semibold font-manrope leading-relaxed'>
              02
            </span>

            <span className='text-center text-white text-base font-bold font-manrope leading-snug mt-9'>
              {t('LinkDisclosure.Step2.title')}
            </span>

            <span className='text-center text-[#bdbdbd] text-base font-bold font-manrope leading-snug mt-2 mb-14 max-w-[30ch] w-full'>
              {t('LinkDisclosure.Step2.subtitle')}
            </span>

            <Link href='https://drive.google.com/drive/folders/16YYQ8Kqp7qjKkWGUHh98T0n8hAQomwIv?usp=share_link' target='_blank'>
              <Button className='bg-[#b3ff53] text-[#350fc9]' size='large'>
                {t('LinkDisclosure.Step2.action')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className='flex flex-col items-center py-8 px-16 bg-[#f0f2f8] rounded-2xl mt-9'>
        <span className='text-center text-[#717984] text-xs font-medium font-manrope uppercase leading-tight'>
          {t('BoostSales.badge')}
        </span>

        <h2 className='text-center text-[#494b4f] text-[32px] font-medium font-manrope leading-tight mt-7 mb-12'>
          {t('BoostSales.title1')}
          <br />
          {t('BoostSales.title2')}
        </h2>

        <h3 className='text-center text-[#717984] text-lg font-normal font-manrope leading-tight max-w-[58ch] w-full'>
          {t('BoostSales.subtitle')}
        </h3>

        <Image className='w-full h-auto my-16' src='/images/welcome-partner/funnel-clickmax.webp' alt='Imagem de um funil montado no clickmax' width={1119} height={185} />

        <a href='#link-de-associado'>
          <Button className='bg-[#b3ff53] text-[#350fc9]' size='large'>
            {t('BoostSales.action')}
          </Button>
        </a>
      </section>

      <Ranking />

      <ModalBankDetails />
    </>
  )
}
