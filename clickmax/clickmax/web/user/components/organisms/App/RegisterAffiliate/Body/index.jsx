'use client'

import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import { Spinner } from '@/components/atoms'
import { useParams } from 'next/navigation'
import { Button, Icons } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import Link from 'next/link'
import { modalActions } from '@/store/ducks/modal'
import { Drawers } from '@/constants'
import RequestMembershipDrawer from '../../MarketplaceDetails/RequestMembershipDrawer'

export default function Body () {
  const t = useTranslations('RegisterAffiliate')
  const { projectId } = useParams()
  const formatter = useFormatter()

  const { marketplace: { show: { data, firstLoading } } } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.marketplace.show({ id: projectId })
  }, [])

  const { user } = useSnapshot(globalStore)
  // const { hash } = useParams()
  // const router = useRouter()
  // const isLoggedIn = !!user.profile

  useEffect(() => {
    globalActions.user.getProfile()
  }, [])

  // const registerAffiliation = async () => {
  //   if (isLoggedIn) {
  //     const { isSuccess } = await globalActions.affiliates.register({ registerAffiliationBody: { hash } })

  //     if (isSuccess) {
  //       router.push(`/welcome-affiliate/${hash}`)
  //     }
  //   } else {
  //     router.push(`${process.env.NEXT_PUBLIC_CLICKMAX_APP_URL}/login?a=${hash}`)
  //   }
  // }

  if (user.isLoading || firstLoading) {
    return (
      <div className='w-screen h-screen flex justify-center items-center'>
        <Spinner />
      </div>
    )
  }

  return (
    <div className='w-full flex flex-col gap-10 items-center pt-10'>
      <Icons.Clickmax className='fill-primary-800' />
      <div className='w-full max-w-[600px] text-center flex flex-col items-center gap-2'>
        <p className='text-2xl font-semibold text-primary-800'>{t('title')}</p>
        <p className='max-w-[460px] text-base font-semibold text-black-base'>{t('desc1')} {data?.project?.name} {t('of')} {data?.owner?.name} {t('desc2')}</p>
      </div>
      <div className='w-full flex justify-center gap-12'>
        <div className='w-full max-w-[456px] flex flex-col justify-start gap-14'>
          <div className='w-full flex items-center justify-center rounded-2xl h-[480px] bg-black-charcoal'>
            <img src={data?.project?.thumbnail ? data.project.thumbnail : '/images/marketplace/clickmax.png'} alt="" className='w-[456px] h-[480px]' />
          </div>

          <div className='flex flex-col gap-8 max-w-[415px]'>
            <p className='text-sm font-semibold text-gray-900'>{t('about')}</p>

            <div className='w-full flex flex-col gap-4'>
              <div className='flex items-center gap-4'>
                <img src={data?.owner?.imageUrl ? data.owner.imageUrl : '/images/marketplace/profile.png'} alt="" className='rounded-full w-10 h-10' />
                <p className='text-lg font-semibold text-black-base'>{data?.owner?.name}</p>
              </div>
              <p className='text-sm font-medium text-gray-600'>{data?.owner?.about}</p>
            </div>
          </div>
        </div>

        <div className='cm-box w-full max-w-[585px] flex flex-col gap-10'>
          {/* {
            data?.tags && (
              <div className='flex gap-2'>
                {
                  data?.tags.map(tag => (
                    <span key={tag} className='p-2 bg-[#E7F7E1] rounded-full max-w-max uppercase'><p className='text-[9px] font-semibold text-success-ultra'>{tag}</p></span>
                  ))
                }
                <span className='p-2 bg-[#B3FF53] rounded-full max-w-max uppercase'><p className='text-[9px] font-semibold text-primary-800'>{t('mostWanted')}</p></span>
                <span className='p-2 bg-[#E4ECFF] rounded-full max-w-max uppercase'><p className='text-[9px] font-semibold text-primary-800'>{t('featured')}</p></span>
              </div>
            )
          } */}

          <div>
            <p className='text-sm font-medium text-gray-900'>{t('projectName')}</p>
            <p className='text-[32px] font-semibold text-gray-900'>{data?.project?.name}</p>
          </div>

          <div className='w-full flex gap-16'>
            <div className='flex flex-col gap-4'>
              <p className='text-sm font-semibold text-gray-900'>{t('value')}</p>
              <p className='text-2xl font-semibold text-black-base'>{formatter.number(data?.mainOffer?.price / 100, {
                style: 'currency',
                currency: 'BRL',
              })}</p>
            </div>
            <div className='flex flex-col gap-4'>
              <p className='text-sm font-semibold text-gray-900'>{t('commission')}</p>
              <p className='text-2xl font-semibold text-[#009F23] flex items-center gap-2'>{t('until')} {data?.mainOffer?.commission}%<span className='text-sm font-semibold text-gray-900'> {t('perSale')}</span></p>
            </div>
          </div>

          <div className='w-full'>

          </div>

          <div className='flex flex-col gap-4 m-auto'>
            <Button className='min-w-[289px] flex justify-center' onClick={() => modalActions.open({ id: Drawers.REQUEST_MEMBERSHIP, info: { id: data?.project?.id, name: data?.project?.name } })}>{t('affiliate')}</Button>
            <Link href={`${process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL}/${data?.mainOffer?.hash}`} target='_blank'><Button className='min-w-[289px]' variant='outlined'>{t('buy')}</Button></Link>
          </div>

          <div className='w-full flex flex-col gap-10'>
            {/* <div className='flex flex-col gap-4'>
              <p className='text-sm font-semibold text-gray-900'>{t('rule')}</p>
              <span className='p-2 bg-gray-200 rounded-full max-w-max uppercase'><p className='text-[9px] font-semibold text-gray-700'>{data?.commissioningRule}</p></span>
            </div> */}

            <div className='flex flex-col gap-4'>
              <p className='text-sm font-semibold text-gray-900'>{t('products')}</p>

              <div className='w-full p-8 px-14 rounded-2xl bg-[#F8F9FA]'>
                <ul className='list-disc flex flex-col gap-4'>
                  {
                    (data?.mainOffer || data?.otherOffers) && [data?.mainOffer, ...data?.otherOffers].map((offer, index) => (
                      <li key={index} className='text-sm font-semibold text-gray-500 capitalize'>{offer?.name}</li>
                    ))
                  }
                </ul>
              </div>
            </div>

            <div className='flex flex-col gap-4'>
              <p className='text-sm font-semibold text-gray-900'>{t('projects')}</p>

              <div className='w-full p-8 px-14 rounded-2xl bg-[#F8F9FA]'>
                <ul className='list-disc flex flex-col gap-4'>
                  {data?.project?.content && Object.entries(data.project.content).map(([key, value]) => (
                    value && (
                      <li key={key} className='text-sm font-semibold text-gray-500 capitalize'>
                        {t(`Contents.${key}`)}
                      </li>
                    )
                  ))}
                </ul>
              </div>
            </div>

            <div className='flex flex-col gap-4'>
              <p className='text-sm font-semibold text-gray-900'>{t('aboutProject')}</p>

              <div className='w-full p-8 rounded-2xl bg-[#F8F9FA]'>
                <p className='text-sm font-medium text-black-base'>{data?.project?.description}</p>
              </div>
            </div>
          </div>

          <div className='w-full flex flex-col gap-4 items-center justify-center'>
            <Button className='min-w-[390px] flex justify-center' onClick={() => modalActions.open({ id: Drawers.REQUEST_MEMBERSHIP, info: { id: data?.project?.id, name: data?.project?.name } })}>{t('affiliate')}</Button>
            <p className='text-xs font-medium text-black-base max-w-[390px] text-center'>{t('description')}</p>
          </div>
        </div>
      </div>
      <RequestMembershipDrawer />
    </div>
  )
}
