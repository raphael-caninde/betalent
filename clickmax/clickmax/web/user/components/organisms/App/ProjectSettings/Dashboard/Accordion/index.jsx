'use client'

import { forwardRef, useState } from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cn } from '@/utils/classnames'

import { Icons, StatusBadge, Tooltip } from '@/components/atoms'
import ArchiveOfferModal from '../ArchiceOfferModal'
import { manrope } from '@/styles/fonts'
import { Button } from '@clickmax/ui'
import { useCopyToClipboard } from '@/hooks'
import { useFormatter, useTranslations } from 'next-intl'
import { extractInitials } from '@/utils/extractInitials'
import { useParams } from 'next/navigation'
import { modalActions } from '@/store/ducks/modal'
import { Drawers, Modals } from '@/constants'
import { findCheckoutLogo } from '@/utils/findCheckoutLogo'
import { globalActions } from '@/store'

const AccordionTrigger = forwardRef(
  ({ children, className, ...props }, forwardedRef) => (
        <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger
                ref={forwardedRef}
                className={cn(className)}
                {...props}
            >
                {children}
                <Icons.ArrowDown
                    width={20}
                    height={11}
                    className={cn(
                      'group-data-[state=open]:rotate-180 group-data-[state=open]:duration-500',
                      'group-data-[state=closed]:rotate-0 group-data-[state=closed]:duration-500',
                      'ease-in-out'
                    )}
                />
            </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
  )
)
AccordionTrigger.displayName = AccordionPrimitive.AccordionTrigger.displayName

export default function Accordion ({ items }) {
  const formatter = useFormatter()
  const t = useTranslations('Product.List')
  const t2 = useTranslations('Product.Messages')
  const typesTranslations = useTranslations('Product.Types')
  const { projectSlug } = useParams()

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const [products, setProducts] = useState(items)
  const [tooltipStatesImport, setTooltipStatesImport] = useState({})

  const updateOfferStatus = (offerId, newStatus) => {
    setProducts(prevItems =>
      prevItems.map(item => ({
        ...item,
        offers: item.offers.map(offer =>
          offer.id === offerId ? { ...offer, status: newStatus } : offer
        ),
      }))
    )
  }

  //   const publicEnvPayments = process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL

  return (
        <AccordionPrimitive.Root className="w-full" type="single" collapsible>
            {products.map(item => (
                <AccordionPrimitive.Item
                    key={`accordion-key-${item.id}`}
                    className={cn('w-full', items.length > 1 && 'border-b border-gray-100')}
                    value={`value-${item.id}`}
                >
                    <AccordionTrigger className="group w-full flex items-center gap-[38px] py-[29px]">
                        <div className='w-full flex justify-between items-center'>
                            <div className='flex items-center gap-[25px]'>
                                <div className="w-[60px] h-[60px] flex justify-center items-center rounded-full bg-[url('/images/project/bg-name.png')]">
                                    <p className='text-xl font-bold text-primary-800 leading-none uppercase'>{extractInitials(item.name)}</p>
                                </div>
                                <p className='font-semibold text-lg text-black-base leading-none'
                                >
                                    {item.name}
                                </p>
                            </div>
                            <div className='flex items-center gap-9'>
                                {item.allowsAffiliation && <p className='text-lg font-semibold text-black-base'>{t('asAffiliation')}</p>}
                                <p
                                    className={cn(
                                      'w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 font-semibold text-sm text-black-base leading-none',
                                      manrope.className
                                    )}
                                >
                                    {item.offers.length}
                                </p>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionPrimitive.Content
                        className={cn(
                          'items-center overflow-hidden',
                          'data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown'
                        )}
                    >
                        <div className='w-full'>
                            {
                                item.offers.map((product, index) => (
                                    <div key={`accordion-contet-key-${product?.id}`} className={cn('w-full pl-20', index !== 0 && 'border-t border-gray-300 py-[51px]')}>
                                        <div className='w-full flex justify-end items-center gap-4'>
                                            <Button
                                                onClick={() =>
                                                  globalActions.modal.open({
                                                    id: Modals.ARCHIVE_OFFER,
                                                    info: { offerId: product.id }
                                                  })
                                                }
                                                className='flex items-center justify-center btn-outlined max-h-fit min-h-fit max-w-fit min-w-fit'
                                            >
                                                <span className='text-sm text-center font-semibold text-black-base leading-none'>
                                                    {t('archiveOffer')}
                                                </span>
                                            </Button>

                                            <a href={`/projects/${projectSlug}/products/${product.id}/edit`} className='text-sm font-semibold text-[#0000FF] leading-none'>{t('editOffer')}</a>
                                        </div>
                                        <div className='w-full flex justify-between'>
                                            {index === 0 ? (<div className='py-[7px] px-4 bg-primary-100 rounded-3xl h-max'><p className='text-sm font-medium leading-none text-primary-800'>{t('mainProduct')}</p></div>) : (<p className='font-semibold text-lg text-black-base leading-none capitalize max-w-[315px] truncate'>{product?.name}</p>)}
                                            <div className='w-full max-w-[800px] flex flex-col gap-10 pt-5'>
                                                <div className='w-full flex justify-end items-center pr-4'>
                                                    <div className='w-full flex'>
                                                        <div className='w-full border-r border-gray-300'>
                                                            <p className='text-sm font-semibold text-gray-600 leading-none'>{t('productValue')}</p>
                                                            <div className='flex pt-[22px] pr-9'>
                                                                <div className='flex gap-4 items-center '>
                                                                    <p className={cn('text-sm font-semibold leading-none', product?.newPrice > 0 ? 'text-gray-500 line-through' : 'text-[#3A9020]')}>{formatter.number(product?.originalPrice / 100, {
                                                                      style: 'currency',
                                                                      currency: product?.currency,
                                                                    })}</p>
                                                                    {product?.newPrice > 0 && (
                                                                        <p className='text-sm font-semibold text-[#3A9020] leading-none'>{formatter.number(product?.newPrice / 100, {
                                                                          style: 'currency',
                                                                          currency: product?.currency,
                                                                        })}</p>
                                                                    )}
                                                                </div>
                                                                {
                                                                    (product.isRecurrent && product.recurrentInterval) && (
                                                                        <p className='text-sm font-semibold text-[#3A9020] leading-none'>/{t(`${product.recurrentInterval}`)}</p>
                                                                    )
                                                                }
                                                            </div>
                                                        </div>
                                                        <div className='w-full pl-9 border-r border-gray-300'>
                                                            <p className='text-sm font-semibold text-gray-600 leading-none'>{t('charge')}</p>
                                                            <p className='pt-[22px] text-sm font-semibold text-black-base leading-none'>{product.isRecurrent ? t('signature') : t('unique')}</p>
                                                        </div>
                                                        <div className='w-full pl-9 border-r border-gray-300'>
                                                            <p className='text-sm font-semibold text-gray-600 leading-none'>{t('typeProduct')}</p>
                                                            <p className='pt-[22px] text-sm font-semibold text-black-base leading-none'>{typesTranslations(product?.type)}</p>
                                                        </div>
                                                        <div className='w-full pl-9'>
                                                            <p className='text-sm font-semibold text-gray-600 leading-none pb-4'>{t('status')}</p>
                                                            <Tooltip
                                                                message={
                                                                    product.status === 'pending'
                                                                      ? t2('pending')
                                                                      : product.status === 'archived'
                                                                        ? t2('archived')
                                                                        : t2(product?.incompleteReason[0])}
                                                                side="bottom"
                                                                open={tooltipStatesImport[index] || false}
                                                            >
                                                                <StatusBadge
                                                                    className={cn((product?.incompleteReason[0] || product.status === 'pending') && 'cursor-pointer')}
                                                                    status={product.status}
                                                                    onMouseEnter={() => {
                                                                      if (product?.incompleteReason[0] || product.status === 'pending') {
                                                                        setTooltipStatesImport(prevState => ({
                                                                          ...prevState,
                                                                          [index]: true,
                                                                        }))
                                                                      }
                                                                    }}
                                                                    onMouseLeave={() => {
                                                                      if (product?.incompleteReason[0] || product.status === 'pending') {
                                                                        setTooltipStatesImport(prevState => ({
                                                                          ...prevState,
                                                                          [index]: false,
                                                                        }))
                                                                      }
                                                                    }}
                                                                >
                                                                        {t(`Status.${product.status}`)}
                                                                    </StatusBadge>
                                                            </Tooltip>
                                                        </div>
                                                    </div>
                                                </div>
                                                {product.status === 'refused' && <p className='text-sm font-medium text-gray-500'>{t('contact')}</p>}
                                                {
                                                    product?.externalUrl && (
                                                        <div className='w-full flex justify-between items-center gap-6'>
                                                            <p className='text-sm font-semibold text-gray-800'>{t('externalCheckout')}</p>
                                                            <div className=' bg-[#F8F9FA] min-w-[537px] p-6 py-[19px] rounded-full flex gap-6 items-center justify-between'>
                                                                <div className='w-[34px] h-[34px] bg-gray-400 rounded-full flex justify-center items-center'>
                                                                    {findCheckoutLogo(product?.externalUrl)}
                                                                </div>
                                                                <a href={product?.externalUrl} target='_blank' className='text-primary-500 max-w-[383px] truncate' rel="noreferrer">{product?.externalUrl}</a>
                                                                <Tooltip
                                                                    message={t('copyLink')}
                                                                    side="bottom"
                                                                    open={openTooltip[index] || false}
                                                                >
                                                                    <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(product?.externalUrl, index)} />
                                                                </Tooltip>

                                                            </div>
                                                        </div>
                                                    )
                                                }

                                                {
                                                    product?.internalUrl && (
                                                        <div className='w-full flex justify-between items-center gap-6'>
                                                            <p className='text-sm font-semibold text-gray-800'>{t('checkout')}</p>
                                                            <div className=' bg-[#F8F9FA] min-w-[537px] p-6 py-[19px] rounded-full flex gap-6 items-center justify-between'>
                                                                <div className='w-[34px] h-[34px] bg-gray-400 rounded-full flex justify-center items-center'>
                                                                    {findCheckoutLogo(product?.internalUrl)}
                                                                </div>
                                                                <a href={product?.internalUrl} target='_blank' className='text-primary-500 max-w-[383px] truncate' rel="noreferrer">{product?.internalUrl}</a>
                                                                <Tooltip
                                                                    message={t('copyLink')}
                                                                    side="bottom"
                                                                    open={openTooltip[index] || false}
                                                                >
                                                                    <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(product?.internalUrl, index)} />
                                                                </Tooltip>

                                                            </div>
                                                        </div>
                                                    )
                                                }

                                                {/* {
                                                    (item.allowsAffiliation && product?.offerHash && product?.hash) && (
                                                        <div className='w-full flex justify-between items-center gap-6'>
                                                            <p className='text-sm font-semibold text-gray-800'>{t('link')}</p>
                                                            <div className=' bg-[#F8F9FA] min-w-[537px] p-6 py-[19px] rounded-full flex gap-6 items-center justify-between'>
                                                                <a href={`${publicEnvPayments}/${product?.offerHash}?a=${product?.hash}`} target='_blank' className='text-primary-500 max-w-[383px] truncate' rel="noreferrer">{`${publicEnvPayments}/${product?.offerHash}?a=${product?.hash}`}</a>
                                                                <Tooltip
                                                                    message={t('copyLink')}
                                                                    side="bottom"
                                                                    open={openTooltip[product?.hash] || false}
                                                                >
                                                                    <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(`${publicEnvPayments}/${product?.offerHash}?a=${product?.hash}`, product?.hash)} />
                                                                </Tooltip>

                                                            </div>
                                                        </div>
                                                    )
                                                } */}

                                                {index === 0 && (<hr className='bg-gray-300' />)}
                                                {
                                                    index === 0 && (
                                                        <div className='w-full flex justify-between items-center pb-16'>
                                                            <p className='w-full max-w-[284px]'>{t('description')}</p>
                                                            <Button
                                                                onClick={() =>
                                                                  modalActions.open({
                                                                    id: Drawers.CREATE_PRODUCT,
                                                                    info: { productId: item.id, variant: item.id }
                                                                  })
                                                                }
                                                                className='btn-outlined'>
                                                                <p>{t('createVariant')}</p>
                                                            </Button>
                                                        </div>
                                                    )
                                                }
                                            </div>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </AccordionPrimitive.Content>
                </AccordionPrimitive.Item>
            ))}

            <ArchiveOfferModal onUpdateOfferStatus={updateOfferStatus}/>

        </AccordionPrimitive.Root>
  )
}
