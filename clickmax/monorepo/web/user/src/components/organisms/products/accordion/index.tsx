import type { GetProducts2xxItem } from '@clickmax/products-sdk'
import { Button, Dropdown, Icons } from '@clickmax/ui'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { useNavigate } from '@tanstack/react-router'
import { forwardRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import IconsAtoms from '@/components/atoms/icons'
import StatusBadge from '@/components/atoms/status-badge'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import { usePriceRange } from '@/hook/use-price-range'
import useRouterHook from '@/hook/use-router'
import { cn } from '@/shared/lib/classnames'
import { openCreateProductDrawer } from '@/store/drawers/open-drawers'
import { openArchiveOfferModal, openUnarchiveOfferModal } from '@/store/modals/open-modals'
import { extractInitials } from '@/utils/extractInitials'
import { formatCurrency } from '@/utils/format-currency'

const AccordionTrigger = forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ children, className, ...props }, forwardedRef) => (
  <AccordionPrimitive.Header>
    <AccordionPrimitive.Trigger ref={forwardedRef} className={cn(className)} {...props}>
      <Icons.ArrowDown
        width={24}
        height={24}
        className={cn(
          'group-data-[state=open]:rotate-[-450deg] group-data-[state=open]:duration-500',
          'group-data-[state=closed]:rotate-[-360deg] group-data-[state=closed]:duration-500',
          'ease-in-out',
        )}
      />
      {children}
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
))
AccordionTrigger.displayName = AccordionPrimitive.AccordionTrigger.displayName

interface AccordionItemProps {
  item: GetProducts2xxItem
  tooltipStatesImport: { [key: string]: boolean }
  setTooltipStatesImport: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>
  itemsLength: number
}

function AccordionItem({
  item,
  tooltipStatesImport,
  setTooltipStatesImport,
  itemsLength,
}: AccordionItemProps) {
  const priceRange = usePriceRange(item?.offers)
  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const { t: translations } = useTranslation()
  const t = translations('Product.List', { returnObjects: true })
  const t2 = translations('Product.Messages', { returnObjects: true })
  const typesTranslations = translations('Product.Types', {
    returnObjects: true,
  })

  return (
    <AccordionPrimitive.Item
      key={`accordion-key-${item.id}`}
      className={cn('w-full', itemsLength > 1 && 'border-gray-100 border-b')}
      value={`value-${item.id}`}
    >
      <AccordionTrigger className="group flex w-full items-center gap-5 rounded-lg bg-[#FCFCFDB2] p-6 shadow-box-shadow [&_svg]:rotate-0 group-data-[state=open]:[&_svg]:rotate-[270deg]">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-[25px]">
            <AvatarComponent
              src={`${item.offers[0]?.thumbnail}?${Date.now()}` || ''}
              fallback={extractInitials(item.name)}
              delayMs={600}
              fallbackClassName="min-w-16 min-h-16 max-w-16 max-h-16 rounded-lg bg-[#EFF1F2] text-[#60646C]"
              className="max-h-16 min-h-16 min-w-16 max-w-16 rounded-lg bg-[#EFF1F2] text-[#60646C]"
              avatarClassName="object-contain"
            />
            <p className="font-semibold text-black-base text-lg leading-none">{item.name}</p>
          </div>
          <div className="flex w-full max-w-min items-center justify-end gap-10">
            <div className="flex w-full flex-col gap-2">
              <p className="min-w-max font-semibold text-[#697077] text-sm">{t.offers}</p>
              <p className="min-w-max font-normal text-[#60646C] text-xs">{item.offers.length}</p>
            </div>
            <div className="flex w-full flex-col gap-2">
              <p className="min-w-max font-semibold text-[#697077] text-sm">{t.typeProduct}</p>
              <p className="min-w-max font-normal text-[#60646C] text-xs">
                {typesTranslations[item.offers[0]?.type as keyof typeof typesTranslations]}
              </p>
            </div>
            <div className="flex w-full flex-col gap-2">
              <p className="min-w-max font-semibold text-[#697077] text-sm">{t.charge}</p>
              <p className="min-w-max font-normal text-[#60646C] text-xs">
                {item.offers[0]?.isRecurrent ? t.signature : t.unique}
              </p>
            </div>
            <div className="flex w-full flex-col gap-2">
              <p className="min-w-max font-semibold text-[#697077] text-sm">{t.productValue}</p>
              <div className="flex">
                <div className="flex items-center gap-4">
                  <p className={cn('min-w-max font-normal text-xs')}>
                    {item?.offers.length === 1
                      ? formatCurrency(priceRange.min)
                      : `${formatCurrency(priceRange.min)} – ${formatCurrency(priceRange.max)}`}
                  </p>
                </div>
                {item.offers[0]?.isRecurrent && item.offers[0]?.recurrentInterval && (
                  <p className="font-normal text-[#60646C] text-xs">
                    /{String(t[item.offers[0].recurrentInterval.toString() as '3'])}
                  </p>
                )}
              </div>
            </div>
            <div className="flex w-full flex-col gap-2">
              <p className="font-semibold text-[#697077] text-sm">{t.status}</p>
              <Tooltip
                message={
                  item.offers[0]?.status === 'pending'
                    ? t2.pending
                    : item.offers[0]?.status === 'archived'
                      ? t2.archived
                      : t2[item.offers[0]?.incompleteReason[0] as keyof typeof t2] || ''
                }
                side="bottom"
                open={(item.offers[0] && tooltipStatesImport[item.offers[0].id ?? '']) || false}
              >
                <StatusBadge
                  className={cn(
                    'min-w-max font-normal text-xs',
                    (item.offers[0]?.incompleteReason[0] || item.offers[0]?.status === 'pending') &&
                      'cursor-pointer',
                  )}
                  status={item.offers[0]?.status ?? 'pending'}
                  onMouseEnter={() => {
                    if (
                      item.offers[0]?.incompleteReason[0] ||
                      item.offers[0]?.status === 'pending'
                    ) {
                      setTooltipStatesImport((prevState) => ({
                        ...prevState,
                        [item.offers[0]?.id ?? 'unknown-id']: true,
                      }))
                    }
                  }}
                  onMouseLeave={() => {
                    if (
                      item.offers[0]?.incompleteReason[0] ||
                      item.offers[0]?.status === 'pending'
                    ) {
                      setTooltipStatesImport((prevState) => ({
                        ...prevState,
                        [item.offers[0]?.id ?? 'unknown-id']: false,
                      }))
                    }
                  }}
                >
                  {t.Status[item.offers[0]?.status as keyof typeof t.Status]}
                </StatusBadge>
              </Tooltip>
            </div>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionPrimitive.Content
        className={cn(
          'items-center overflow-hidden rounded-lg bg-white shadow-box-shadow',
          'data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown',
        )}
      >
        <div className="w-full">
          {item.offers.map((product, index) => (
            <div
              key={`accordion-contet-key-${product?.id}`}
              className={cn('flex w-full flex-col gap-2 border p-4 pl-20')}
            >
              <div className="flex w-full items-center justify-between">
                {index === 0 ? (
                  <p className="font-inter font-medium text-[#3A3D41] text-xs capitalize leading-none">
                    {t.mainProduct}
                  </p>
                ) : (
                  <p className="font-inter font-medium text-[#3A3D41] text-xs capitalize leading-none">
                    {product?.name}
                  </p>
                )}
                <div className="flex w-full max-w-[800px] items-center gap-6">
                  <div className="flex w-full flex-col gap-2">
                    <p className="font-semibold text-[#697077] text-sm">{t.typeProduct}</p>
                    <p className="font-normal text-[#60646C] text-xs">
                      {typesTranslations[product?.type as keyof typeof typesTranslations]}
                    </p>
                  </div>
                  <div className="flex w-full flex-col gap-2">
                    <p className="font-semibold text-[#697077] text-sm">{t.charge}</p>
                    <p className="font-normal text-[#60646C] text-xs">
                      {product.isRecurrent ? t.signature : t.unique}
                    </p>
                  </div>
                  <div className="flex w-full flex-col gap-2">
                    <p className="font-semibold text-[#697077] text-sm">{t.productValue}</p>
                    <div className="flex">
                      <div className="flex items-center gap-4">
                        <p
                          className={cn(
                            'font-normal text-xs',
                            product.newPrice ? 'line-through' : 'text-[#60646C]',
                          )}
                        >
                          {formatCurrency(product?.originalPrice / 100)}
                        </p>
                        {product.newPrice && (
                          <p className="font-normal text-[#60646C] text-xs">
                            {formatCurrency(product.newPrice / 100)}
                          </p>
                        )}
                      </div>
                      {product.isRecurrent && product.recurrentInterval && (
                        <p className="font-normal text-[#60646C] text-xs">
                          /{String(t[product.recurrentInterval.toString() as '3'])}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex w-full flex-col gap-2">
                    <p className="font-semibold text-[#697077] text-sm">{t.status}</p>
                    <Tooltip
                      message={
                        product.status === 'pending'
                          ? t2.pending
                          : product.status === 'archived'
                            ? t2.archived
                            : t2[product?.incompleteReason[0] as keyof typeof t2] || ''
                      }
                      side="bottom"
                      open={tooltipStatesImport[index] || false}
                    >
                      <StatusBadge
                        className={cn(
                          'font-normal text-xs',
                          (product?.incompleteReason[0] || product.status === 'pending') &&
                            'cursor-pointer',
                        )}
                        status={product.status}
                        onMouseEnter={() => {
                          if (product?.incompleteReason[0] || product.status === 'pending') {
                            setTooltipStatesImport((prevState) => ({
                              ...prevState,
                              [index]: true,
                            }))
                          }
                        }}
                        onMouseLeave={() => {
                          if (product?.incompleteReason[0] || product.status === 'pending') {
                            setTooltipStatesImport((prevState) => ({
                              ...prevState,
                              [index]: false,
                            }))
                          }
                        }}
                      >
                        {t.Status[product.status as keyof typeof t.Status]}
                      </StatusBadge>
                    </Tooltip>
                  </div>

                  {product.status === 'refused' && (
                    <p className="font-medium text-gray-500 text-sm">{t.contact}</p>
                  )}
                  {product?.externalUrl && (
                    <div className="flex w-full flex-col gap-2">
                      <p className="font-semibold text-[#697077] text-sm">{t.externalCheckout}</p>
                      <div className="flex w-full gap-1">
                        <Tooltip
                          message={t.copyLink}
                          side="bottom"
                          open={openTooltip[index] || false}
                        >
                          <Icons.Copy
                            width={16}
                            height={16}
                            className="cursor-pointer stroke-[#03A0F0]"
                            onClick={() =>
                              product?.externalUrl && handleTooltipCopy(product.externalUrl, index)
                            }
                          />
                        </Tooltip>
                        <a
                          href={product?.externalUrl}
                          target="_blank"
                          className="max-w-[88px] truncate font-normal text-[#03A0F0] text-xs"
                          rel="noreferrer"
                        >
                          {product?.externalUrl}
                        </a>
                      </div>
                    </div>
                  )}
                  {product?.internalUrl && (
                    <div className="flex w-full flex-col gap-2">
                      <p className="font-semibold text-[#697077] text-sm">{t.checkout}</p>
                      <div className="flex w-full gap-1">
                        <Tooltip
                          message={t.copyLink}
                          side="bottom"
                          open={openTooltip[index] || false}
                        >
                          <Icons.Copy
                            width={16}
                            height={16}
                            className="cursor-pointer stroke-[#03A0F0]"
                            onClick={() =>
                              product?.internalUrl && handleTooltipCopy(product.internalUrl, index)
                            }
                          />
                        </Tooltip>
                        <a
                          href={product?.internalUrl}
                          target="_blank"
                          className="max-w-[88px] truncate font-normal text-[#03A0F0] text-xs"
                          rel="noreferrer"
                        >
                          {product?.internalUrl}
                        </a>
                      </div>
                    </div>
                  )}
                  <Dropdown.Root>
                    <Dropdown.Trigger>
                      <div className="max-h-max cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                        <IconsAtoms.Dots className="h-4 w-4 stroke-[#1f2123]" />
                      </div>
                    </Dropdown.Trigger>
                    <Dropdown.Portal>
                      <Dropdown.Content
                        arrowPadding={500}
                        side="left"
                        sideOffset={5}
                        className="z-30 flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
                      >
                        {[
                          {
                            id: 'menu-toggle-active',
                            action: () => {
                              if (product.status === 'archived') {
                                void openUnarchiveOfferModal({
                                  offerId: product.id,
                                })
                              } else {
                                void openArchiveOfferModal({
                                  offerId: product.id,
                                })
                              }
                            },
                            label:
                              product.status === 'archived' ? t.unarchiveOffer : t.archiveOffer,
                            icon: IconsAtoms.Switch,
                            close: true,
                          },
                          {
                            id: 'menu-toggle-edit',
                            action: () => {
                              void navigate({
                                to: `/${orgSlug}/products/product/${product.id}`,
                              })
                            },
                            label: t.editOffer,
                            icon: IconsAtoms.Edit,
                            close: true,
                          },
                        ].map((item) => {
                          const Component = 'button'

                          const options = {
                            href: null,
                          }

                          return (
                            <Dropdown.Item
                              key={item.id}
                              className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                              onSelect={(e) => {
                                if (item.action) {
                                  e.preventDefault()
                                  void item.action()
                                }
                              }}
                              asChild
                            >
                              <Component
                                {...Object.fromEntries(
                                  Object.entries(options).filter(([_, value]) => value !== null),
                                )}
                              >
                                <div className="flex h-6 w-6 items-center justify-center">
                                  <item.icon className={cn('h-4 w-4 stroke-[#697077]')} />
                                </div>
                                <span
                                  className={cn(
                                    'flex-1 text-left font-inter text-[#697077] text-sm',
                                  )}
                                >
                                  {item.label}
                                </span>
                              </Component>
                            </Dropdown.Item>
                          )
                        })}
                        <Dropdown.Arrow className="fill-white" />
                      </Dropdown.Content>
                    </Dropdown.Portal>
                  </Dropdown.Root>
                </div>
              </div>
            </div>
          ))}
          <div className="flex w-full flex-col items-center justify-center gap-4 p-4">
            <p className="font-inter font-medium text-[#3A3D41] text-xs">{t.description}</p>
            <Button
              variant="ghost"
              onClick={() =>
                void openCreateProductDrawer({
                  productId: item.id,
                  isVariant: true,
                })
              }
            >
              <p>{t.createVariant}</p>
            </Button>
          </div>
        </div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  )
}

export default function Accordion({ items }: { items: GetProducts2xxItem[] }) {
  const [tooltipStatesImport, setTooltipStatesImport] = useState<{
    [key: string]: boolean
  }>({})

  return (
    <AccordionPrimitive.Root className="flex w-full flex-col gap-2" type="single" collapsible>
      {items.map((item) => (
        <AccordionItem
          key={`accordion-key-${item.id}`}
          item={item}
          tooltipStatesImport={tooltipStatesImport}
          setTooltipStatesImport={setTooltipStatesImport}
          itemsLength={items.length}
        />
      ))}
    </AccordionPrimitive.Root>
  )
}
