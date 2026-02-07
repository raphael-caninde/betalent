import type { GetCoproductions2xxItem } from '@clickmax/products-sdk'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { extractInitials } from '@/utils/extractInitials'
import { formatCurrency } from '@/utils/format-currency'

const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ children, className, ...props }, forwardedRef) => (
  <AccordionPrimitive.Header>
    <AccordionPrimitive.Trigger ref={forwardedRef} className={cn(className)} {...props}>
      {children}
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
))
AccordionTrigger.displayName = AccordionPrimitive.AccordionTrigger.displayName

export default function AccordionCoProduct({ items }: { items: GetCoproductions2xxItem[] }) {
  const { t: translations } = useTranslation()
  const t = translations('Product.List', {
    returnObjects: true,
  })
  const typesTranslations = translations('Product.Types', {
    returnObjects: true,
  })

  return (
    <AccordionPrimitive.Root className="w-full" type="single" collapsible>
      {items.map((item, index) => (
        <AccordionPrimitive.Item
          key={`accordion-key-${item.name}`}
          className={cn(
            'flex w-full flex-col gap-2',
            items.length > 1 && 'border-gray-100 border-b',
          )}
          value={`value-${index}`}
        >
          <AccordionTrigger className="group flex w-full items-center gap-[38px] py-[29px]">
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-[25px]">
                <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[url('/images/project/bg-name.png')]">
                  <p className="font-bold text-primary-800 text-xl uppercase leading-none">
                    {extractInitials(item.name)}
                  </p>
                </div>
                <p className={cn('font-semibold text-black-base text-lg leading-none')}>
                  {item.name}
                </p>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionPrimitive.Content
            className={cn(
              'items-center overflow-hidden',
              'data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown',
            )}
          >
            <div className="w-full">
              <div
                key={`accordion-contet-key-${item.name}`}
                className={cn(
                  'flex w-full justify-end pl-20',
                  index !== 0 && 'border-gray-300 border-t py-[51px]',
                )}
              >
                {index !== 0 && (
                  <p className="max-w-[315px] truncate font-semibold text-black-base text-lg capitalize leading-none">
                    {item.name}
                  </p>
                )}
                <div className="flex w-full max-w-[760px] flex-col gap-10">
                  <div className="items-centers flex w-full justify-end">
                    <div className="flex w-full max-w-[580px]">
                      <div className="w-full border-gray-300 border-r">
                        <p className="font-semibold text-gray-600 text-sm leading-none">
                          {t.productOrinigalValue}
                        </p>
                        <div className="flex items-center gap-4 pt-[22px]">
                          <p
                            className={cn(
                              'font-semibold text-sm leading-none',
                              (item?.newPrice ?? 0) > 0
                                ? 'text-gray-500 line-through'
                                : 'text-[#3A9020]',
                            )}
                          >
                            {formatCurrency(item.originalPrice / 100)}
                          </p>
                          {(item?.newPrice ?? 0) > 0 && (
                            <p className="font-semibold text-[#3A9020] text-sm leading-none">
                              {formatCurrency((item?.newPrice ?? 0) / 100)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="w-full border-gray-300 border-r pl-9">
                        <p className="font-semibold text-gray-600 text-sm leading-none">
                          {t.typeProduct}
                        </p>
                        <p className="pt-[22px] font-semibold text-black-base text-sm leading-none">
                          {typesTranslations[item?.type]}
                        </p>
                      </div>
                      <div className="w-full pl-9">
                        <p className="font-semibold text-gray-600 text-sm leading-none">
                          {t.sharedRevenue}
                        </p>
                        <p className="pt-[22px] font-semibold text-black-base text-sm leading-none">
                          {item.commission}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {index === 0 && <hr className="bg-gray-300" />}
                </div>
              </div>
            </div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  )
}
