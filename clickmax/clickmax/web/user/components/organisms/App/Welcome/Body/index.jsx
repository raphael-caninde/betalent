'use client'

import { currentVersion } from '@clickmax/config/kyc'
import { Modals } from '@/constants'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { ProjectSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { Button, Input, Skeleton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import ExceededModal from '../../ExceededModal'
import { useSnapshot } from 'valtio'
import { useEffect, useState } from 'react'
import { projectActions } from '@/store/ducks/project'
import buildPayload from '@/utils/buildPayload'
import { cn } from '@/utils/classnames'
import Link from 'next/link'
import Mifge from '../Mifge'
import { Icons, Tooltip } from '@/components/atoms'
import FunnelBuilderTrainingModal from '../FunnelBuilderTrainingModal'
import Playlist from './Playlist'

export default function Body () {
  const t = useTranslations('Welcome.Body')
  const t3 = useTranslations('Welcome.Toast')
  const router = useRouter()
  const [isLoadingRedirects, setIsLoadingRedirects] = useState(true)

  const {
    affiliates,
    project: { listAll, refetch },
    projectFilters,
    user: { access, firstLoading: firstLoadingUser, profile, isLoading },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (profile) {
      if (profile?.id && (!profile?.kyc?.version || (profile?.kyc?.version !== currentVersion))) {
        router.push('/kyc')
        setIsLoadingRedirects(false)
        return
      }
      setIsLoadingRedirects(false)
    }
  }, [profile, firstLoadingUser, isLoading])

  useEffect(() => {
    const keys = ['column', 'order']

    projectActions.listAll(
      buildPayload(keys, projectFilters?.filters, {
        page: projectFilters.filters.page,
        perPage: projectFilters.filters.perPage,
      })
    )
  }, [refetch, projectFilters.filters.page, projectFilters.filters.perPage])

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    handleSubmit,
    register,
  } = useForm({
    resolver: zodResolver(ProjectSchema.create),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, error, response } = await globalActions.project.create(data)

    if (isSuccess) {
      globalActions.toast.open({
        title: t3('title'),
        description: t3('description'),
        type: 'success',
      })
      router.push(`/projects/${response?.project?.slug}/edit/dashboard`)
      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Projects', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const viewFunnels = async () => {
    if (listAll?.data?.length > 0) {
      router.push(`/projects/${listAll?.data[0].slug}/funnels/templates`)
      return
    }

    const { isSuccess, response } = await globalActions.project.create({ name: 'Meu primeiro projeto' })

    if (isSuccess) {
      router.push(`/projects/${response?.project?.slug}/funnels/templates`)
    }
  }

  const isUserTicto = (access?.features?.ticto_code === 'ODF0BED35' || access?.features?.ticto_code === 'OA44064CA') && !profile?.configs?.isViewModalFunnelBuild

  useEffect(() => {
    globalActions.affiliates.showClickmaxHash()
    globalActions.seller.getSeller()
  }, [])

  useEffect(() => {
    if (isUserTicto) {
      globalActions.modal.open({ id: Modals.FUNNEL_BUILDER_TRAINING })
    }
  }, [isUserTicto])

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const publicEnvPayments = process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL

  if (isLoading || firstLoadingUser || isLoadingRedirects) {
    return (
      <>
        <Skeleton className='w-full rounded-2xl min-h-[700px]' />
      </>
    )
  }

  return (
    <>
      <div className='flex flex-col gap-9'>
        <div className="w-full max-w-[780px] flex items-center gap-2">
          <img src='/images/welcome/stamp.png' alt="Stamp" width={184} height={157} />
          <div className="flex flex-col gap-4">
            <p className="text-[22px] font-semibold leading-[26px] text-black-base pt-6">{t('congratulations')}</p>
            {/* <p className="text-[13px] font-semibold leading-[15px] text-[#0000FF]">{t('shared')}</p> */}
          </div>
        </div>
        {firstLoadingUser
          ? (<>
            <Skeleton className='w-full rounded-2xl min-h-[484px]' />
          </>)
          : (<>
            {access?.features?.mifge
              ? (
                <Mifge />
                )
              : (
                <form onSubmit={onSubmit} className={cn('w-full flex justify-between bg-[#B3FF53] rounded-2xl pt-[35px] pb-[21px] pl-[52px] pr-16', listAll?.data?.length > 0 ? '' : 'items-center')}>
                  <div className={cn('w-full min-h-[184px] flex flex-col gap-4', listAll?.data?.length > 0 ? 'max-w-[320px]' : 'max-w-[361px]')}>
                    <p className="w-full text-[32px] font-semibold text-black-base leading-[38px]">{listAll?.data?.length > 0 ? t('projectName') : t('firstProjectName')}</p>

                    <p className="w-full max-w-[287px] text-sm font-medium leading-[16px] text-gray-700">{t('projectNamePlaceholder')}</p>
                  </div>
                  <div className={cn('w-full max-w-[598px] flex flex-col items-start', listAll?.data?.length > 0 ? 'gap-[80px]' : ' justify-between gap-6')}>
                    {listAll?.data?.length > 0 && <Link href='/projects' className='text-[13px] ml-auto mr-0 underline font-semibold leading-[15px] text-[#0000FF]'>{t('accessProjects')}</Link>}
                    <div className={cn('w-full flex gap-[19px]', listAll?.data?.length > 0 ? '' : 'flex-wrap')}>
                      <Input.Field
                        className='rounded-full'
                        placeholder={t('createProject')}
                        {...register('name')}
                      />
                      <Button className='max-w-[259px]'>{t('createProject')}</Button>
                    </div>
                  </div>
                </form>
                )
            }
          </>)}

        <Playlist />
      </div>

      <div className='w-full mt-[66px] flex flex-col gap-9'>
        <div className='w-full flex gap-8'>
          {access?.features?.mifge &&
            <div className='w-full max-w-[392px] bg-white rounded-2xl p-[42px] flex flex-col items-center gap-16'>
              <img src="/images/funnel-mockup.png" alt="Funnel Image" width={229} height={216} className='max-h-[216px]' />

              <div className='flex flex-col gap-8'>
                <p className='text-[40px] font-semibold leading-[40px] text-primary-900'>{t('theFunnel')} <br />
                  {t('funnelTitle')} </p>
                <p className='text-lg font-semibold leading-[21px] text-primary-900'>{t('funnelDescription')}</p>
              </div>
            </div>
          }
          <div className='w-full flex justify-between bg-white rounded-2xl pt-[57px] px-[49px] pb-[53px]'>
            <div className='w-full flex flex-col justify-between gap-8'>
              <p className='w-full max-w-[387px] text-[40px] font-semibold leading-[48px] text-primary-900'>{t('copyTitle')}</p>
              <div className='w-full max-w-[445px] flex flex-col gap-[37px]'>
                <p className='text-lg font-semibold leading-[21px] text-primary-900'>{t('copyDescription')}</p>
                <Button onClick={viewFunnels} className='btn-outlined max-w-[249px] cursor-pointer'>{t('viewFunnels')}</Button>
              </div>
            </div>
            <img src="/images/funnel-mockup.png" alt="Funnel Image" width={229} height={216} className='max-h-[216px]' />
          </div>
        </div>

        {(profile?.flags?.affiliatesEnabled && affiliates.showClickmaxHash.data?.offerHash) && (
          <div className='flex gap-[84px] items-end cm-box max-w-max'>
            <div className='max-w-[756px]'>
              <p className='text-[40px] font-semibold text-primary-900'>{t('affiliateProgram')}</p>
              <p className='text-2xl font-semibold text-primary-900 pt-16 pb-6 max-w-[610px]'>{t('affiliateProgramDescription')}</p>
              <div className='w-full flex justify-between items-center gap-9'>
                <p className='text-sm font-semibold text-gray-600 min-w-max'>{t('linkAffiliate')}</p>
                <div className=' bg-[#F8F9FA] w-full p-6 py-[19px] rounded-full flex gap-6 items-center justify-between'>
                  <a href={`${publicEnvPayments}/${affiliates.showClickmaxHash.data?.offerHash}?a=${affiliates.showClickmaxHash.data?.affiliateHash}`} target='_blank' className='text-primary-500 max-w-[383px] truncate' rel="noreferrer">{`${publicEnvPayments}/${affiliates.showClickmaxHash.data?.offerHash}?a=${affiliates.showClickmaxHash.data?.affiliateHash}`}</a>
                  <Tooltip
                    message={t('copyLink')}
                    side="bottom"
                    open={openTooltip[0] || false}
                  >
                    <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(`${publicEnvPayments}/${affiliates.showClickmaxHash.data?.offerHash}?a=${affiliates.showClickmaxHash.data?.affiliateHash}`, 0)} />
                  </Tooltip>

                </div>
              </div>
            </div>
            {/* <div className='w-full max-w-[200px] flex flex-col gap-8'>
              <p className='text-2xl font-semibold text-black-base'>{t('received')}</p>
              <p className='text-2xl font-semibold text-black-base'>R$ 0</p>
              <p className='text-sm font-semibold text-black-base'>{t('init')}</p>
              </div> */}
          </div>
        )}

        {/* <div className='w-full flex justify-between bg-white rounded-2xl py-7 pl-[46px] pr-[55px]'>
          <div className='w-full max-w-[440px] flex flex-col justify-between'>
            <p className='text-[40px] font-semibold leading-[48px] text-primary-900 pt-7'>{t('affiliate')}</p>
            <div className='w-full max-w-[445px] flex flex-col gap-5'>
              <p className='text-lg font-semibold leading-[21px] text-primary-900'>{t('affiliateDescription')}</p>
              <Button className='btn-outlined max-w-[249px] cursor-pointer'>{t('link')}</Button>
            </div>
          </div>
          <img src="/images/welcome/hand.png" alt="Funnel Image" width={291} height={293} />

        </div> */}

        {/* <div className='w-full flex justify-between'>
          <div className='w-full max-w-[392px] pt-[55px] pb-[48px] px-12 bg-white rounded-2xl'>
            <img src="/images/funnel-mockup.png" alt="Funnel Image" width={136} height={136} />

            <div className='flex flex-col gap-12 pt-[120px]'>
              <p className='text-2xl font-semibold leading-[28px] text-primary-900'>{t('paymentsTitle')}</p>
              <p className='text-base font-medium leading-[24px] text-gray-900'>{t('paymentDescription')}</p>
            </div>
          </div>

          <div className='w-full max-w-[392px] pt-[55px] pb-[48px] px-12 bg-white rounded-2xl'>
            <img src="/images/funnel-mockup.png" alt="Funnel Image" width={136} height={136} />

            <div className='flex flex-col gap-12 pt-[120px]'>
              <p className='text-2xl font-semibold leading-[28px] text-primary-900'>{t('adsTitle')}</p>
              <p className='text-base font-medium leading-[24px] text-gray-900'>{t('adsDescriptions')}</p>
            </div>
          </div>

          <div className='w-full max-w-[392px] pt-[55px] pb-[48px] px-12 bg-white rounded-2xl'>
            <img src="/images/funnel-mockup.png" alt="Funnel Image" width={136} height={136} />

            <div className='flex flex-col gap-12 pt-[120px]'>
              <p className='text-2xl font-semibold leading-[28px] text-primary-900'>{t('resultsTitle')}</p>
              <p className='text-base font-medium leading-[24px] text-gray-900'>{t('resultsDescription')}</p>
            </div>
          </div>

        </div> */}
        <ExceededModal />
        <FunnelBuilderTrainingModal />
      </div>
    </>
  )
}
