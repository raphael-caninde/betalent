import { Icons } from '@clickmax/ui'
import * as Accordion from '@radix-ui/react-accordion'
import * as Avatar from '@radix-ui/react-avatar'
import * as Checkbox from '@radix-ui/react-checkbox'
import { forwardRef, useEffect, useRef } from 'react'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/shared/lib/formatters'
import type { Offer } from '@/shared/model/offer'
import { Check } from '@/shared/ui/icons'
import { getOffer, getOffers } from '../lib/product-helpers.js'
import type { Product } from '../model/product-contracts.js'

const OfferItem = forwardRef<
  HTMLDivElement,
  Offer & {
    showBorder: boolean
    value?: string[] | string
    onSelect: (offer: Offer) => void
    products: Array<Product>
  }
>(
  (
    {
      id,
      name,
      originalPrice,
      currency,
      showBorder,
      value,
      products,
      thumbnail,
      onSelect,
    }: Offer & {
      showBorder: boolean
      value?: string[] | string
      products: Array<Product>
      onSelect: (offer: Offer) => void
    },
    ref,
  ) => {
    const checkboxId = `checkbox-${id}`
    const isSelected = Array.isArray(value) ? value.includes(id) : value === id

    return (
      <div ref={ref}>
        <Checkbox.Root
          value={id}
          id={checkboxId}
          checked={isSelected}
          onCheckedChange={() => {
            const offer = getOffer(getOffers(products), id)
            if (offer) onSelect(offer)
          }}
          className={cn(
            'flex w-full items-center justify-between rounded-[14px] bg-[#ffffffcc] p-4 shadow-product focus-visible:hidden',
            {
              'rounded-[14px] border-none p-4': !showBorder,
            },
          )}
          style={
            isSelected
              ? {
                  background:
                    'radial-gradient(209.57% 249.28% at 225.81% -136.26%, rgba(254, 255, 228, 0.16) 0%, rgb(212 255 0 / 6%) 100%), radial-gradient(601.22% 333.44% at 278.6% -204.67%, rgba(254, 255, 228, 0.20) 0%, rgba(212, 255, 0, 0.00) 100%), rgba(239, 241, 242, 0.80)',
                }
              : undefined
          }
        >
          <div className="flex items-center gap-4">
            <Avatar.Root className="h-[64px] w-[64px] overflow-hidden rounded-lg">
              <Avatar.Image src={thumbnail} alt={name} className="h-full w-full object-cover" />
              <Avatar.Fallback
                className="flex h-full w-full items-center justify-center bg-[#F0F2F5] font-inter font-semibold text-neutral-dark"
                delayMs={100}
              >
                {name.substring(0, 2).toUpperCase()}
              </Avatar.Fallback>
            </Avatar.Root>

            <div className="flex flex-col gap-1">
              <span className="text-start font-inter font-semibold text-[18px] text-neutral-ultra-dark leading-[140%] tracking-[-0.065px]">
                {name}
              </span>

              <span className="text-start font-inter font-normal text-neutral-dark text-xs leading-[150%]">
                {formatCurrency(originalPrice, currency)}
              </span>
            </div>
          </div>

          <div className="flex gap-3 self-start">
            <div
              className={cn(
                'h-5 w-5 cursor-pointer rounded-full border border-[#0000000a] bg-white',
                {
                  'shadow-[0px_1.333px_2.667px_0px_rgba(28,32,36,0.18)]': !isSelected,
                },
              )}
            >
              <Checkbox.Indicator className="relative flex h-full w-full items-center justify-center rounded-md after:h-full after:w-full after:rounded-full after:border after:border-[rgba(255,255,255,0.48)] after:bg-black-base after:shadow-switch">
                <Check className="absolute stroke-white p-[1px]" />
              </Checkbox.Indicator>
            </div>
          </div>
        </Checkbox.Root>
      </div>
    )
  },
)

OfferItem.displayName = 'OfferItem'

const OfferItemVariant = forwardRef<
  HTMLDivElement,
  Offer & {
    showBorder: boolean
    value?: string[] | string
    onSelect: (offer: Offer) => void
    products: Array<Product>
    isCurrentSelected?: boolean
  }
>(
  (
    {
      id,
      name,
      originalPrice,
      currency,
      showBorder,
      value,
      products,
      isCurrentSelected,
      onSelect,
    }: Offer & {
      showBorder: boolean
      value?: string[] | string
      products: Array<Product>
      onSelect: (offer: Offer) => void
      isCurrentSelected?: boolean
    },
    ref,
  ) => {
    const checkboxId = `checkbox-${id}`
    const isSelected = Array.isArray(value) ? value.includes(id) : value === id

    return (
      <div ref={ref}>
        <Checkbox.Root
          value={id}
          id={checkboxId}
          checked={isSelected}
          onCheckedChange={() => {
            const offer = getOffer(getOffers(products), id)
            if (!offer) return null
            onSelect(offer)
            return null
          }}
          className={cn(
            'flex w-full items-center justify-between bg-[#ffffffcc] p-4 py-3 shadow-product focus-visible:hidden',
            {
              'border-none p-4': !showBorder,
            },
          )}
          style={
            isSelected || isCurrentSelected
              ? {
                  background:
                    'radial-gradient(209.57% 249.28% at 225.81% -136.26%, rgba(254, 255, 228, 0.16) 0%, rgb(212 255 0 / 6%) 100%), radial-gradient(601.22% 333.44% at 278.6% -204.67%, rgba(254, 255, 228, 0.20) 0%, rgba(212, 255, 0, 0.00) 100%), rgba(239, 241, 242, 0.80)',
                }
              : undefined
          }
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <div
                className={cn(
                  'h-5 w-5 cursor-pointer rounded-full border border-[#0000000a] bg-white',
                  {
                    'shadow-[0px_1.333px_2.667px_0px_rgba(28,32,36,0.18)]': !isSelected,
                  },
                )}
              >
                <Checkbox.Indicator className="relative flex h-full w-full items-center justify-center rounded-md after:h-full after:w-full after:rounded-full after:border after:border-[rgba(255,255,255,0.48)] after:bg-black-base after:shadow-switch">
                  <Check className="absolute stroke-white p-[1px]" />
                </Checkbox.Indicator>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-start font-inter font-normal text-neutral-dark text-xs leading-[150%]">
                {name}
              </span>

              <span className="text-start font-inter font-semibold text-[18px] text-neutral-ultra-dark leading-[140%] tracking-[-0.065px]">
                {formatCurrency(originalPrice, currency)}
              </span>
            </div>
          </div>
        </Checkbox.Root>
      </div>
    )
  },
)

OfferItemVariant.displayName = 'OfferItemVariant'

const ProductItem = forwardRef<
  HTMLDivElement,
  Product & {
    value?: string[] | string
    onSelect: (offer: Offer) => void
    products: Array<Product>
  }
>(
  (
    {
      id,
      name,
      offers,
      value,
      onSelect,
      products,
    }: Product & {
      value?: string[] | string
      onSelect: (offer: Offer) => void
      products: Array<Product>
    },
    ref,
  ) => {
    if (!offers.length) return null
    const variations = offers.filter((offer) => !offer.isMain).length
    const firstOffer = offers[0]!
    const isSelected = Array.isArray(value)
      ? value.includes(id)
      : value && offers.find((item) => item.id === value)
    const isSingleOffer = variations === 0 && firstOffer.isMain
    return isSingleOffer ? (
      <OfferItem
        {...firstOffer}
        products={products}
        showBorder
        ref={ref}
        value={value}
        onSelect={onSelect}
      />
    ) : (
      <Accordion.Root type="multiple">
        <Accordion.Item value={id}>
          <Accordion.Header className="flex">
            <Accordion.Trigger
              className="group flex w-full items-center justify-between rounded-[14px] bg-[#ffffffcc] p-4 shadow-product data-[state=open]:rounded-b-none"
              style={
                isSelected
                  ? {
                      background:
                        'radial-gradient(209.57% 249.28% at 225.81% -136.26%, rgba(254, 255, 228, 0.16) 0%, rgb(212 255 0 / 6%) 100%), radial-gradient(601.22% 333.44% at 278.6% -204.67%, rgba(254, 255, 228, 0.20) 0%, rgba(212, 255, 0, 0.00) 100%), rgba(239, 241, 242, 0.80)',
                    }
                  : undefined
              }
            >
              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  <Icons.ArrowDown className='transition-transform duration-300 group-data-[state="open"]:rotate-180' />
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-start font-inter font-semibold text-[18px] text-neutral-ultra-dark leading-[140%] tracking-[-0.065px]">
                    {name}
                  </span>

                  <span className="text-start font-inter font-normal text-neutral-dark text-xs leading-[150%]">
                    {formatCurrency(firstOffer.originalPrice, firstOffer.currency)}
                  </span>
                </div>
              </div>

              <Avatar.Root className="h-[64px] w-[64px] overflow-hidden rounded-lg">
                <Avatar.Image
                  src={firstOffer.thumbnail}
                  alt={name}
                  className="h-full w-full object-cover"
                />
                <Avatar.Fallback
                  className="flex h-full w-full items-center justify-center bg-[#F0F2F5] font-inter font-semibold text-neutral-dark"
                  delayMs={100}
                >
                  {name.substring(0, 2).toUpperCase()}
                </Avatar.Fallback>
              </Avatar.Root>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden rounded-b-[14px] shadow-product transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            {offers.map((offer) => (
              <OfferItemVariant
                {...offer}
                key={offer.id}
                products={products}
                value={value}
                showBorder
                onSelect={onSelect}
                isCurrentSelected={!!isSelected}
              />
            ))}
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    )
  },
)
ProductItem.displayName = 'ProductItem'

interface OfferSelectorProps {
  products: Array<Product>
  onSelect: (offer: Offer) => void
  value?: string[] | string
  className?: string
  newOfferId?: string
}

export function OfferSelector({
  products,
  onSelect,
  value,
  className,
  newOfferId,
}: OfferSelectorProps) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    if (typeof value === 'string' && newOfferId && refs.current[value]) {
      refs.current[value]!.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      })
    }
  }, [value, newOfferId])

  return (
    <div className={cn('flex flex-col gap-4 p-1', className)}>
      {products.map((product) => (
        <ProductItem
          {...product}
          key={product.id}
          ref={(el) => {
            refs.current[product.offers[0]!.id] = el
          }}
          onSelect={onSelect}
          value={value}
          products={products}
        />
      ))}
    </div>
  )
}
