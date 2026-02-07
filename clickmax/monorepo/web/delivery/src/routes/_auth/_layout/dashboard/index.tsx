import type {
  GetAllPurchasesDeliveredCategory,
  GetAllPurchasesDeliveredOrder,
} from '@clickmax/temis-sdk'
import { Icons, Input, Select } from '@clickmax/ui'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { debounce } from 'lodash'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { temisRepository } from '@/shared/api/temis-repository'
import { queryClient } from '@/shared/lib/query-client'
import LayoutContainer from '@/shared/ui/layout-container'
import { DeliveryCard } from '@/widgets/delivery-card'

type CategoryId =
  (typeof GetAllPurchasesDeliveredCategory)[keyof typeof GetAllPurchasesDeliveredCategory]
type OrderId = (typeof GetAllPurchasesDeliveredOrder)[keyof typeof GetAllPurchasesDeliveredOrder]

type CategoryItem = { id: CategoryId; value: string }
type OrderItem = { id: OrderId; value: string }

const DashboardComponent = () => {
  const { t: translations } = useTranslation()
  const t = translations('dashboard', { returnObjects: true })

  const [inputValue, setInputValue] = useState('')
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>({
    id: 'asc',
    value: translations('dashboard.filters.order.options.asc'),
  })

  const categoryOptions: CategoryItem[] = [
    { id: 'link', value: translations('dashboard.filters.categories.options.link') },
    { id: 'file', value: translations('dashboard.filters.categories.options.file') },
    { id: 'event', value: translations('dashboard.filters.categories.options.event') },
    { id: 'email', value: translations('dashboard.filters.categories.options.email') },
    { id: 'membership', value: translations('dashboard.filters.categories.options.membership') },
  ]

  const orderOptions: OrderItem[] = [
    { id: 'desc', value: translations('dashboard.filters.order.options.desc') },
    { id: 'asc', value: translations('dashboard.filters.order.options.asc') },
  ]

  const { data } = temisRepository.useGetAllPurchasesDelivered({
    searchText,
    category: selectedCategory ? selectedCategory.id : undefined,
    order: selectedOrder?.id,
  })

  const debouncedSetSearchText = useMemo(
    () =>
      debounce((value: string) => {
        setSearchText(value)
      }, 500),
    [],
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)
    debouncedSetSearchText(value)
  }

  return (
    <LayoutContainer title={t.title} classNameTitle="text-2xl md:text-[2.5rem]">
      <div className="hidden justify-between md:flex">
        <div className="relative flex w-full max-w-[260px]">
          <Input.Field
            placeholder={t.filters.search.placeholder}
            id="search"
            value={inputValue}
            onChange={handleChange}
            version="simple"
            className="rounded-full pl-9"
          />
          <Icons.Search className="-translate-y-1/2 absolute top-1/2 left-3 size-4 stroke-[#DEE0E2]" />
        </div>

        <div className="flex gap-2">
          <div className="w-[160px]">
            <Select.Root
              items={orderOptions}
              selectedItem={selectedOrder}
              onSelectedItemChange={({ selectedItem }) => {
                setSelectedOrder((selectedItem as OrderItem) ?? null)
              }}
            >
              <div className="relative">
                <Select.Button className="items-center rounded-full bg-white px-6 py-[11px] shadow-box-shadow">
                  {({ selectedItem, isOpen }) => (
                    <>
                      <div className="flex w-full items-center gap-2 truncate">
                        <p className="cm-select-text-button">
                          {selectedItem ? selectedItem.value : 'Ordenar'}
                        </p>
                      </div>
                      {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                    </>
                  )}
                </Select.Button>

                <Select.List className="rounded-lg border-t bg-white shadow-box-shadow">
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => (
                      <li
                        className="cm-select-item truncate py-2 pr-4 pl-5"
                        key={item.id}
                        {...getItemProps({ item, index })}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                      >
                        {item.value}
                      </li>
                    ))
                  }
                </Select.List>
              </div>
            </Select.Root>
          </div>

          <div className="w-[195px]">
            <Select.Root
              items={categoryOptions}
              selectedItem={selectedCategory}
              onSelectedItemChange={({ selectedItem }) => {
                setSelectedCategory((selectedItem as CategoryItem) ?? undefined)
              }}
            >
              <div className="relative">
                <Select.Button className="items-center rounded-full bg-white px-6 py-[11px] shadow-box-shadow">
                  {({ selectedItem, isOpen }) => (
                    <>
                      <div className="flex w-full items-center gap-2 truncate">
                        <p className="cm-select-text-button">
                          {selectedItem ? selectedItem.value : t.filters.categories.placeholder}
                        </p>
                      </div>
                      {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                    </>
                  )}
                </Select.Button>

                <Select.List className="rounded-lg border-t bg-white shadow-box-shadow">
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => (
                      <li
                        className="cm-select-item truncate py-2 pr-4 pl-5"
                        value={item.value}
                        key={item.id}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                        {...getItemProps({ item, index })}
                      >
                        {item.value}
                      </li>
                    ))
                  }
                </Select.List>
              </div>
            </Select.Root>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col flex-wrap gap-4 md:flex-row">
        {data?.purshases.map((product) => (
          <DeliveryCard key={product.id} product={product} />
        ))}
      </div>
    </LayoutContainer>
  )
}

export const Route = createFileRoute('/_auth/_layout/dashboard/')({
  loader: () =>
    queryClient.ensureQueryData(temisRepository.getGetAllPurchasesDeliveredQueryOptions()),
  onError: () => {
    throw redirect({
      to: '/',
    })
  },
  component: DashboardComponent,
})
