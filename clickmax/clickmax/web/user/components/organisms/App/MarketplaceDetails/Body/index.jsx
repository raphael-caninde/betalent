'use client'

import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useParams } from 'next/navigation'
import { Button, Skeleton } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import Link from 'next/link'
import { useEffect } from 'react'
import { modalActions } from '@/store/ducks/modal'
import { Drawers, Modals } from '@/constants'
import RequestMembershipDrawer from '../RequestMembershipDrawer'
import ApprovalModal from '../ApprovalModal'
import { useErrors } from '@/hooks'

export default function Body () {
  const t = useTranslations('RegisterAffiliate')
  const { projectId } = useParams()
  const formatter = useFormatter()
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { marketplace: { show: { data, firstLoading }, createProjectAffiliation: { isLoading } } } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const onSubmit = async () => {
    if (data?.project?.isManualApproval) {
      modalActions.open({ id: Drawers.REQUEST_MEMBERSHIP, info: { id: data?.project?.id, name: data?.project?.name } })
      return
    }

    const { isSuccess, error, response } = await globalActions.marketplace.createProjectAffiliation({
      projectId: data?.project?.id
    })

    if (isSuccess) {
      modalActions.open({ id: Modals.APPROVAL_MODAL, info: { slug: response?.projectSlug } })
      return
    }

    if (error.message.includes('Affiliation request for project with ID') || error.message.includes('Pending/approved')) {
      globalActions.toast.open({ type: 'error', description: t('requestAlreadyExists') })
      handleClose()

      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  useEffect(() => {
    globalActions.marketplace.show({ id: projectId })
  }, [])

  if (firstLoading) {
    return (
      <Skeleton className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
    )
  }

  return (
    <div className='w-full flex flex-col gap-10 items-center pt-10'>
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
          {
            data?.tags.length > 0 && (
              <div className='flex gap-2'>
                {
                  data?.tags.map(tag => (
                    <span key={tag} className='p-2 bg-[#B3FF53] rounded-full max-w-max uppercase'><p className='text-[9px] font-semibold text-primary-800'>{tag}</p></span>
                  ))
                }
              </div>
            )
          }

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

          {
            data?.otherOffers && data?.otherOffers?.length > 0 && (
              <div className='w-full bg-gray-100 p-6 rounded-lg'>
                <div className='flex items-center gap-2 pb-10'>
                  <p className='text-sm font-semibold text-gray-500'>{t('commissionTitle')}</p>
                </div>
                <div className='w-full flex flex-col gap-8'>
                  {
                    data?.otherOffers.map(offer => (
                      <div key={offer.id} className='w-full flex items-center gap-4'>
                        <div className='flex flex-col gap-2 min-w-[110px]'>
                          <p className='text-xs font-semibold text-gray-500 uppercase'>{t(`Types.${offer?.type}`)}</p>
                          <p className='text-xs font-medium text-black-base capitalize'>{offer?.name}</p>
                        </div>
                        <div className='flex flex-col gap-2 min-w-[110px]'>
                          <p className='text-xs font-semibold text-gray-500 uppercase'>{t('values')}</p>
                          <p className='text-xs font-medium text-black-base'>{formatter.number(offer.price / 100, {
                            style: 'currency',
                            currency: 'BRL',
                          })}</p>
                        </div>
                        <div className='flex flex-col gap-2 min-w-[110px]'>
                          <p className='text-xs font-semibold text-gray-500 uppercase'>{t('commissions')}</p>
                          <p className='text-xs font-medium text-black-base'>{offer?.commission}%</p>
                        </div>
                        <div className='flex flex-col gap-2 min-w-[110px]'>
                          <p className='text-xs font-semibold text-gray-500 uppercase'>{t('receive')}</p>
                          <p className='text-xs font-medium text-[#009F23]'>
                            {formatter.number(((offer?.price * offer?.commission) / 100) / 100, {
                              style: 'currency',
                              currency: 'BRL',
                            })}
                          </p>
                        </div>
                      </div>
                    ))
                  }
                </div>
              </div>
            )
          }

          <div className='flex flex-col gap-4 m-auto'>
            <Button className='min-w-[289px] flex justify-center' onClick={onSubmit} disabled={isLoading} isLoading={isLoading}>{t('affiliate')}</Button>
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
            <Button className='min-w-[390px] flex justify-center' onClick={onSubmit} disabled={isLoading} isLoading={isLoading}>{t('affiliate')}</Button>
            <p className='text-xs font-medium text-black-base max-w-[390px] text-center'>{t('description')}</p>
          </div>
        </div>
      </div>
      <RequestMembershipDrawer />
      <ApprovalModal />
    </div>
  )
}
