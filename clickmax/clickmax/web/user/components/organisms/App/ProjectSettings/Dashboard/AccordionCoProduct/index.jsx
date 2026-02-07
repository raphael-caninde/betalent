'use client'

import * as React from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cn } from '@/utils/classnames'

import { Icons } from '@/components/atoms'
import { manrope } from '@/styles/fonts'
import { useFormatter, useTranslations } from 'next-intl'
import { extractInitials } from '@/utils/extractInitials'

const AccordionTrigger = React.forwardRef(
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

export default function AccordionCoProduct ({ items }) {
  const formatter = useFormatter()
  const t = useTranslations('Product.List')
  const typesTranslations = useTranslations('Product.Types')

  return (
        <AccordionPrimitive.Root className="w-full" type="single" collapsible>
            {items.map((item, index) => (
                <AccordionPrimitive.Item
                    key={`accordion-key-${index}`}
                    className={cn('w-full', items.length > 1 && 'border-b border-gray-100')}
                    value={`value-${index}`}
                >
                    <AccordionTrigger className="group w-full flex items-center gap-[38px] py-[29px]">
                        <div className='w-full flex justify-between items-center'>
                            <div className='flex items-center gap-[25px]'>
                                <div className="w-[60px] h-[60px] flex justify-center items-center rounded-full bg-[url('/images/project/bg-name.png')]">
                                    <p className='text-xl font-bold text-primary-800 leading-none uppercase'>{extractInitials(item.name)}</p>
                                </div>
                                <p className={cn(
                                  'font-semibold text-lg text-black-base leading-none',
                                  manrope.className
                                )}
                                >
                                    {item.name}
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

                            <div key={`accordion-contet-key-${index}`} className={cn('w-full flex pl-20 justify-end', index !== 0 && 'border-t border-gray-300 py-[51px]')}>
                                {index !== 0 && (<p className='font-semibold text-lg text-black-base leading-none capitalize max-w-[315px] truncate'>{item.name}</p>)}
                                <div className='w-full max-w-[760px] flex flex-col gap-10'>
                                    <div className='w-full flex justify-end items-centers'>
                                        <div className='w-full flex max-w-[580px]'>
                                            <div className='w-full border-r border-gray-300'>
                                                <p className='text-sm font-semibold text-gray-600 leading-none'>{t('productOrinigalValue')}</p>
                                                <div className='flex gap-4 items-center pt-[22px]'>
                                                    <p className={cn('text-sm font-semibold leading-none', item.newPrice > 0 ? 'text-gray-500 line-through' : 'text-[#3A9020]')}>{formatter.number(item.originalPrice / 100, {
                                                      style: 'currency',
                                                      currency: 'BRL',
                                                    })}</p>
                                                    {item.newPrice > 0 && (
                                                        <p className='text-sm font-semibold text-[#3A9020] leading-none'>{formatter.number(item.newPrice / 100, {
                                                          style: 'currency',
                                                          currency: 'BRL',
                                                        })}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className='w-full pl-9 border-r border-gray-300'>
                                                <p className='text-sm font-semibold text-gray-600 leading-none'>{t('typeProduct')}</p>
                                                <p className='pt-[22px] text-sm font-semibold text-black-base leading-none'>{typesTranslations(item.type)}</p>
                                            </div>
                                            <div className='w-full pl-9'>
                                                <p className='text-sm font-semibold text-gray-600 leading-none'>{t('sharedRevenue')}</p>
                                                <p className='pt-[22px] text-sm font-semibold text-black-base leading-none'>{item.commission}%</p>
                                            </div>

                                        </div>
                                    </div>

                                    {index === 0 && (<hr className='bg-gray-300' />)}
                                </div>
                            </div>
                        </div>
                    </AccordionPrimitive.Content>
                </AccordionPrimitive.Item>
            ))}
        </AccordionPrimitive.Root>
  )
}
