'use client'

import { useState, useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { Button, Icons, Skeleton } from '@clickmax/ui'
import { Icons as AtomIcons } from '@/components/atoms'
import { ElevioModal } from '@/components/molecules'
import CreateFunnelDrawer from '../../TemplatesFunnelV2/CreateFunnelDrawer'
import Preview from '../../TemplatesPage/Preview'
import { /* Modals, */ ElevioCategories, Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
// import TemplatePageList from '../../TemplatePageList'
import { CreatePageDrawer } from '../../TemplatePageDetails'
import { useSnapshot } from 'valtio'
import { modalActions } from '@/store/ducks/modal'

export default function Body () {
  const router = useRouter()
  const { templateId } = useParams()

  const templateFunnelsT = useTranslations('TemplateFunnels')
  const funnelTypesT = useTranslations('FunnelTypes')

  const { funnel: { showInfo } } = useSnapshot(globalStore)
  const { product: { listInternalProducts } } = useSnapshot(globalStore)
  const { user: { access } } = useSnapshot(globalStore)

  const category = showInfo.data?.category
  const isTemplateBasic = !category || category === 'basic'
  const isTemplatePremium = category === 'premium'
  const isTemplateSpecial = category === 'special'

  const premiumPlans = [
    'teams',
    'business',
    'enterprise',
  ]

  const hasAccessToPremium = isTemplatePremium && (premiumPlans.includes(access?.mainPlanType || '') || access?.legacy)

  const hasAccessToSpecial = isTemplateSpecial &&
  showInfo.data?.productIds &&
  showInfo.data?.productIds.length > 0 &&
  listInternalProducts.data.find(product => product.id === showInfo.data?.productIds[0])?.id === access?.productId

  const canUseTemplate = isTemplateBasic || hasAccessToPremium || hasAccessToSpecial

  const videos = showInfo.data?.videos

  const [isVideoHidden, setIsVideoHidden] = useState(false)
  const [currentVideo, setCurrentVideo] = useState()

  const iframeRef = useRef(null)

  function getVideoIdFromUrl (url) {
    const urlParams = new URLSearchParams(new URL(url).search)
    return urlParams.get('v')
  }

  // TODO: Usar essa função ao mostrar a lista de packs de páginas
  /* function handleUseTemplate () {
    window.scrollBy({
      top: 680,
      behavior: 'smooth',
    })
  } */

  function handleUpgradePlan () {
    if (isTemplatePremium) {
      router.push('/plans')
    } else if (isTemplateSpecial) {
      router.push('https://bilhon.typeform.com/to/s7sj8Onf')
    }
  }

  /* TODO: Usar essa função ao mostrar a lista de packs de páginas
  function handleSelectPack (packId) {
    modalActions.open({ id: Drawers.CREATE_FUNNEL, info: packId })
  }

  function handlePreviewTemplate (page) {
    globalActions.modal.open({ id: Modals.PAGE_PREVIEW, info: page })
  } */

  // TODO: Remover essa função ao mostrar a lista de packs de páginas
  function handleUseFreeTemplate () {
    modalActions.open({ id: Drawers.CREATE_FUNNEL })
  }

  useEffect(() => {
    globalActions.funnel.showInfo({ funnelId: templateId })
    globalActions.product.listInternalProducts()
    globalActions.user.getProfile()
  }, [])

  useEffect(() => {
    if (videos && videos.length) {
      setCurrentVideo(showInfo.data?.videos[0])
    }
  }, [videos])

  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://player.pandavideo.com.br/api.js'
    script.async = true
    document.body.appendChild(script)

    script.onload = () => {
      window.onPandaPlayerApiLoad = () => {
        const player = new window.PandaPlayer('panda-player', {
          onReady: () => {
            document.getElementById('play').onclick = () => player.play()
            document.getElementById('pause').onclick = () => player.pause()
          },
        })
      }
      window.onPandaPlayerApiLoad()
    }

    return () => {
      document.body.removeChild(script)
    }
  }, [currentVideo?.url])

  if (showInfo.isLoading) {
    return (
      <Skeleton className='w-full h-screen flex justify-center items-center rounded-3xl'/>
    )
  }

  return (
    <div className="flex w-full py-6 flex-col items-center">
      {videos?.length > 0 && videos.some(video => video !== null) && currentVideo && (
        <div className={cn('relative flex flex-col w-full py-10 px-8 items-start justify-between gap-4 rounded-2xl bg-black-base transition-colors duration-500 ease-in-out',
          (isVideoHidden || !showInfo.data?.showVideos) && 'bg-transparent')}
        >
          <div
            onClick={() => setIsVideoHidden(!isVideoHidden)}
            className='flex pt-4 items-center gap-1 absolute -top-2 cursor-pointer'
          >
            <span className='text-gray-500 text-xs font-medium leading-[140%]'>
              {isVideoHidden
                ? templateFunnelsT('TemplateDetails.showFunnelVideo')
                : templateFunnelsT('TemplateDetails.hideFunnelVideo')
              }
            </span>

            {isVideoHidden
              ? <Icons.ArrowDown className='stroke-gray-500' />
              : <Icons.UpArrow className='stroke-gray-500' />
            }
          </div>

          <div className={cn('relative flex items-center gap-5 self-stretch h-[444px] opacity-100 transition-all duration-500 ease-in-out',
            isVideoHidden && 'h-0 opacity-0'
          )}>
            {!showInfo.data?.showVideos && !canUseTemplate && isTemplateSpecial && showInfo.data?.productIds && showInfo.data?.productIds.length > 0 && (
              <div className='absolute left-0 top-0 flex w-full h-full bg-black-base backdrop-blur-[7px] opacity-[95%] z-20'>
                <div className='flex flex-col gap-[22px] w-full items-start justify-start p-8'>
                  <Icons.Padlock width={58} height={58} stroke='#F8F9FA' />

                  <p className='text-2xl text-white'>
                    {`${templateFunnelsT('TemplateDetails.templateSpecialExclusiveDescription')} ${listInternalProducts.data.find(product => product.id === showInfo.data?.productIds[0])?.name}`}
                  </p>
                </div>
              </div>
            )}

            <div className='h-full w-full rounded-2xl flex items-center justify-center'>
              <iframe
                ref={iframeRef}
                id='panda-player'
                width='998'
                height='561'
                className='flex w-full h-full rounded-2xl'
                src={currentVideo?.url}
                title={currentVideo?.title}
                frameBorder='0'
                allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                referrerPolicy='strict-origin-when-cross-origin'
                allowFullScreen
              />
            </div>

            <div className='flex h-full min-w-[467px] flex-col items-start rounded-lg'>
              <div className='flex p-4 justify-between items-center self-stretch rounded-t-lg bg-[#25272d] bg-blend-multiply'>
                <span className='text-white text-lg font-semibold leading-[140%] -tracking-[0.36px]'>
                  {templateFunnelsT('TemplateDetails.videoSectionTitle')}
                </span>
              </div>

              <div className='flex flex-col max-h-[444px] p-6 items-start gap-8 self-stretch rounded-b-lg bg-[#2e3036] bg-blend-multiply overflow-y-scroll'>
                {showInfo.data?.videos?.map(video => (
                  <div
                    key={video.url}
                    onClick={() => setCurrentVideo(video)}
                    className={cn('flex w-full min-h-[92px] gap-4 rounded-lg cursor-pointer hover:bg-[#25272d] transition-colors duration-500 ease-in-out',
                      video.url === currentVideo?.url && 'bg-[#25272d]'
                    )}
                  >
                    <img
                      className='aspect-video min-w-[161px] h-full flex shrink-0 rounded-lg'
                      src={`https://b-vz-2cdebb25-226.tv.pandavideo.com.br/${getVideoIdFromUrl(video.url)}/thumbnail.jpg`}
                      alt={video.title}
                      width={161}
                      height={92}
                    />

                    <div className='flex items-start justify-center h-auto w-full flex-col gap-4'>
                      <span className='text-white text-base font-semibold leading-[140%] -tracking-[0.08px]'>
                        {video?.title}
                      </span>

                      {/* TODO: Implementar duração do vídeo
                      <div className='flex py-1 px-2 items-center justify-center gap-2 rounded-[4px] bg-[#202126] bg-blend-multiply'>
                        <span className='text-white text-xs font-medium leading-[140%]'>
                          00:40
                        </span>
                      </div> */}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={cn('flex flex-col w-full items-center self-stretch pt-12 gap-12 transition-all duration-500 ease-in-out mb-10',
        isVideoHidden && 'pt-0')}
      >
        <div className="flex w-full justify-between items-start self-stretch">
          <div className="flex w-full justify-between items-start self-stretch">
            <div className="flex w-[431px] pr-5 pl-6 flex-col items-start gap-8">
              <div className='flex flex-col items-start self-stretch gap-8'>
              <div className='flex items-center gap-2'>
                <div className='flex w-8 h-8 flex-col justify-center items-center rounded-[26px] bg-primary-800'>
                  <AtomIcons.CXLetters width={20} height={10}/>
                </div>

                <span className='text-sm font-medium text-black-base leading-[140%] -tracking-[0.07px]'>
                  {`${templateFunnelsT('TemplateDetails.templateOwner')} Clickmax`}
                </span>
              </div>

                <span className="text-black-base text-base font-semibold leading-[140%] -tracking-[0.08px]">
                  {`${templateFunnelsT('TemplateDetails.funnelWith')} ${showInfo.data?.steps} ${templateFunnelsT('TemplateDetails.steps')}`}
                </span>

                <p className='text-sm font-medium text-gray-800 leading-[140%]'>
                  {showInfo.data?.description}
                </p>
              </div>

              <div className='flex w-full flex-col items-start gap-8 px-8 py-6 self-stretch bg-white rounded-2xl'>
                <div className={cn('flex items-center justify-center gap-2 rounded-md p-2',
                  isTemplatePremium && 'bg-[#EEE9FF]',
                  isTemplateSpecial && 'bg-[#A3FEFE]'
                )}>
                  {isTemplatePremium && (
                    <Image
                      src={'/images/template-premium.png'}
                      alt={'Template Premium'}
                      quality={100}
                      width={15}
                      height={15}
                      priority
                      className="object-cover"
                    />
                  )}

                  {isTemplateSpecial && (
                    <Image
                      src={'/images/template-exclusive.png'}
                      alt={'Template Special'}
                      quality={100}
                      width={15}
                      height={15}
                      priority
                      className="object-cover"
                    />
                  )}

                  {isTemplateBasic && (
                    <span className='text-sm font-bold text-black-base leading-[140%] tracking-[0.28px] uppercase'>
                      {templateFunnelsT('TemplateDetails.Category.basic')}
                    </span>
                  )}

                  {(isTemplatePremium || isTemplateSpecial) && (
                    <span
                      className={cn(
                        'text-sm font-bold leading-[140%] tracking-[0.28px] uppercase',
                        isTemplatePremium ? 'text-primary-800' : 'text-[#011F1F]'
                      )}
                    >
                      {templateFunnelsT(`TemplateDetails.Category.${category}.title`)}
                    </span>
                  )}
                </div>

                {isTemplatePremium && (
                  <p className="flex w-full text-gray-800 text-sm font-medium leading-[140%]">
                    {access?.mainPlanType === 'personal'
                      ? templateFunnelsT('TemplateDetails.Category.premium.restrictedDescription')
                      : templateFunnelsT('TemplateDetails.Category.premium.grantedDescription')}
                  </p>
                )}

                {showInfo.data?.productIds && showInfo.data?.productIds.length > 0 && isTemplateSpecial && (
                  <p className="flex w-full text-gray-800 text-sm font-medium leading-[140%]">
                    {
                      listInternalProducts.data.find(product => product.id === showInfo.data?.productIds[0])?.id === access?.productId
                        ? (
                      <>
                        {`${templateFunnelsT('TemplateDetails.Category.special.grantedDescription1')} ${listInternalProducts.data.find(product => product.id === showInfo.data?.productIds[0])?.name} ${templateFunnelsT('TemplateDetails.Category.special.grantedDescription2')}`}
                      </>
                          )
                        : (
                            <>
                              {`${templateFunnelsT('TemplateDetails.Category.special.restrictedDescription')} ${listInternalProducts.data.find(product => product.id === showInfo.data?.productIds[0])?.name}`}
                            </>
                          )
                    }
                  </p>
                )}

                <div className='w-full flex justify-start items-start gap-4'>
                  {/* TODO: Quando houver packs de páginas, renderizar o botao, redirecionando o usuario para as rotas necessarias de upgrade ou compra do produto
                  <Button
                    onClick={canUseTemplate ? handleUseTemplate : handleUpgradePlan}
                    className='min-w-full'
                  >
                    {canUseTemplate ? templateFunnelsT('TemplateDetails.useButton') : templateFunnelsT('TemplateDetails.upgradeButton')}
                  </Button> */}
                  <Button
                    onClick={canUseTemplate ? handleUseFreeTemplate : handleUpgradePlan}
                    className='min-w-full'
                  >
                    {canUseTemplate
                      ? templateFunnelsT('TemplateDetails.useButton')
                      : isTemplatePremium
                        ? templateFunnelsT('TemplateDetails.upgradeButton')
                        : templateFunnelsT('TemplateDetails.purchaseButton')
                      }
                  </Button>
                </div>
              </div>

              <div className='flex flex-col items-start self-stretch gap-8'>
                <div className='flex flex-col gap-3'>
                  <span className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08]'>
                    {templateFunnelsT('TemplateDetails.category')}
                  </span>

                  <span className='text-sm font-medium text-gray-700 leading-[140%] capitalize'>
                    {funnelTypesT(showInfo.data?.type)}
                  </span>
                </div>
              </div>
            </div>

            <div className='flex w-[754px] h-[426px] items-center justify-center bg-gray-100 rounded-3xl'>
              <img src={showInfo.data?.imageUrl} alt={showInfo.data?.name} className='rounded-3xl object-cover w-[754px] h-[426px]' />
            </div>
          </div>
        </div>

        {/* access?.mainPlanType === 'teams' && listInternalProducts.data.find(product => product.id === showInfo.data?.productIds[0])?.id === access?.productId && (
          <>
            <hr className='w-full h-[1px] bg-gray-300' />

            <div className='flex flex-col items-center gap-10 rounded-2xl w-full py-6'>
              <div className='flex w-full items-center justify-between'>
                <h2 className='text-black-base font-manrope text-2xl font-semibold text-start w-full flex'>
                  {templateFunnelsT('TemplateDetails.startFunnel')}
                </h2>

                <Button
                  onClick={() => modalActions.open({ id: Drawers.CREATE_FUNNEL })}
                  variant='outlined'
                  className='min-w-[268px]'
                >
                  {templateFunnelsT('Data.createButton')}
                </Button>
              </div>

              <div className='flex gap-5 w-full'>
                <PageCreatorCard
                  onNewPage={() => modalActions.open({ id: Drawers.CREATE_PAGE })}
                />

                {listTemplates.data.map(template => (
                  <TemplatePageCard
                    key={template.id}
                    category={template.category}
                    type={template.type}
                    title={template.name}
                    description={template.description}
                    images={[template.imageUrl, template.packImage]}
                    mainColor={template.hex}
                    onSelect={() => handleSelectTemplate(template.id)}
                    onPreview={() => handlePreviewTemplate(template)}
                  />
                ))}
              </div>
            </div>
          </>
        ) */}

        {/* TODO: Mostrar quando os packs estiverem prontos em PROD
        <hr className='w-full h-[1px] bg-gray-300' />

        <TemplatePageList
          showPageCreatorCard={false}
          showOnlyMainPackPages
          showPackImages
          showPageTypeFilters={false}
          onSelect={handleSelectPack}
          onSelectKey="packId"
          onPreview={handlePreviewTemplate}
        />
        */}
      </div>

      <Preview />

      <CreateFunnelDrawer />
      <CreatePageDrawer />

      <ElevioModal category="Funil" categoryId={ElevioCategories.FUNNEL} className='mt-5' />
    </div>
  )
}
