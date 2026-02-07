import { Input, Skeleton } from '@clickmax/ui'
/* eslint-disable check-file/folder-naming-convention */
import { createFileRoute } from '@tanstack/react-router'
import { debounce } from 'lodash'
import { useCallback, useState } from 'react'
import { useGetProductsAggregatorsQuery } from '@/entities/product/model/use-get-products-aggregators-query'
import { useListProductsQuery } from '@/entities/product/model/use-list-products-query'
import { dateOrderList, salesOrderList } from '@/entities/projects/lib/filter-list'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { formatCurrency } from '@/shared/lib/formatters'
import { ButtonOpenModerationDrawer } from '@/shared/ui/button-open-moderation-drawer'
import { Card } from '@/shared/ui/card'
import DropdownPortal from '@/shared/ui/dropdown-portal'
import { Search } from '@/shared/ui/icons'
import LayoutContainer from '@/shared/ui/layout-container'
import { ModerationProvider } from '@/shared/ui/moderation-provider'
import PaginationStates from '@/shared/ui/pagination-states'
import RadioGroup from '@/shared/ui/radio-group'
import StatusBadge from '@/shared/ui/status-badge'
import Table from '@/shared/ui/table'
import { TableBoxShadow } from '@/shared/ui/table-box-shadow'
import Tooltip from '@/shared/ui/tooltip'

type ProductStatus = 'pending' | 'refused' | 'blocked' | 'approved'

function ProductTooltip({ product }: { product: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Tooltip message={product} open={open}>
        <p className="max-w-[135px] truncate">{product}</p>
      </Tooltip>
    </div>
  )
}

const ProductsPage = () => {
  const {
    actions,
    snapshot: { productsFilters },
  } = useModeration()

  const [activeStatus, setActiveStatus] = useState<ProductStatus[]>(['pending'])

  const { data, isLoading, isFetching } = useListProductsQuery({
    ...productsFilters,
    status: activeStatus,
  })

  const handleCardClick = (status: ProductStatus) => {
    setActiveStatus((prevStatuses) => {
      const newStatuses = prevStatuses.includes(status)
        ? prevStatuses.filter((s) => s !== status)
        : [...prevStatuses, status]
      return newStatuses.length > 0 ? newStatuses : []
    })
  }

  const debouncedSave = useCallback(
    debounce((value: string) => {
      actions.updateProductsFilters({
        name: value,
      })
    }, 1000),
    [actions],
  )

  const orderByCreatedAt = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={dateOrderList}
            value={
              typeof productsFilters.orderBy?.createdAt === 'string'
                ? productsFilters.orderBy?.createdAt
                : 'asc'
            }
            onChange={(order) => {
              actions.resetAllProducts()
              actions.updateProductsFilters({
                orderBy: {
                  createdAt: order as 'asc' | 'desc',
                },
              })
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const orderByPrice = [
    {
      component: (
        <RadioGroup
          optionClass="mb-0 gap-2 cursor-pointer p-2"
          itemsClass="items-center justify-center"
          textClass="!text-sm !text-subtitle"
          itens={salesOrderList}
          value={
            typeof productsFilters.orderBy?.price === 'string'
              ? productsFilters.orderBy.price
              : 'asc'
          }
          onChange={(order) => {
            actions.resetAllProducts()
            actions.updateProductsFilters({
              orderBy: {
                price: order as 'asc' | 'desc',
              },
            })
          }}
          className="w-full"
        />
      ),
    },
  ]

  const orderBySalesCount = [
    {
      component: (
        <RadioGroup
          optionClass="mb-0 gap-2 cursor-pointer p-2"
          itemsClass="items-center justify-center"
          textClass="!text-sm !text-subtitle"
          itens={salesOrderList}
          value={
            typeof productsFilters.orderBy?.salesCount === 'string'
              ? productsFilters.orderBy.salesCount
              : 'asc'
          }
          onChange={(order) => {
            actions.resetAllProducts()
            actions.updateProductsFilters({
              orderBy: {
                salesCount: order as 'asc' | 'desc',
              },
            })
          }}
          className="w-full"
        />
      ),
    },
  ]

  const orderByFirstSaleAt = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={dateOrderList}
            value={
              typeof productsFilters.orderBy?.firstSaleAt === 'string'
                ? productsFilters.orderBy?.firstSaleAt
                : 'asc'
            }
            onChange={(order) => {
              actions.resetAllProducts()
              actions.updateProductsFilters({
                orderBy: {
                  firstSaleAt: order as 'asc' | 'desc',
                },
              })
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const orderByModeratedAt = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={dateOrderList}
            value={
              typeof productsFilters.orderBy?.moderatedAt === 'string'
                ? productsFilters.orderBy?.moderatedAt
                : 'asc'
            }
            onChange={(order) => {
              actions.resetAllProducts()
              actions.updateProductsFilters({
                orderBy: {
                  moderatedAt: order as 'asc' | 'desc',
                },
              })
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const { isPending: isPendingAggregators, data: dataAggregators } =
    useGetProductsAggregatorsQuery()

  const columns = [
    {
      column: 'Produto',
    },
    {
      key: 'Data de criação',
      column: (
        <DropdownPortal
          options={orderByCreatedAt}
          controller={false}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            actions.removeProductsFilters('orderBy')
          }}
          confirmButtonFunction={() => {
            if (productsFilters.orderBy?.createdAt) {
              actions.updateProductsFilters({
                orderBy: {
                  createdAt: productsFilters.orderBy.createdAt,
                },
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Data de criação</div>
        </DropdownPortal>
      ),
    },
    {
      column: 'Criador',
    },
    {
      key: 'Preço',
      column: (
        <DropdownPortal
          options={orderByPrice}
          controller={false}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            actions.removeProductsFilters('orderBy')
          }}
          confirmButtonFunction={() => {
            if (productsFilters.orderBy?.price) {
              actions.updateProductsFilters({
                orderBy: {
                  price: productsFilters.orderBy.price,
                },
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Preço</div>
        </DropdownPortal>
      ),
    },
    {
      column: 'Status',
      className: 'justify-center',
    },
    {
      column: 'Status de moderação',
      className: 'justify-center',
    },
    {
      key: 'Número de vendas',
      column: (
        <DropdownPortal
          options={orderBySalesCount}
          controller={false}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            actions.removeProductsFilters('orderBy')
          }}
          confirmButtonFunction={() => {
            if (productsFilters.orderBy?.salesCount) {
              actions.updateProductsFilters({
                orderBy: {
                  salesCount: productsFilters.orderBy.salesCount,
                },
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Número de vendas</div>
        </DropdownPortal>
      ),
      className: 'justify-center',
    },
    {
      key: 'Data da primeira venda',
      column: (
        <DropdownPortal
          options={orderByFirstSaleAt}
          controller={false}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            actions.removeProductsFilters('orderBy')
          }}
          confirmButtonFunction={() => {
            if (productsFilters.orderBy?.firstSaleAt) {
              actions.updateProductsFilters({
                orderBy: {
                  firstSaleAt: productsFilters.orderBy.firstSaleAt,
                },
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Data da primeira venda</div>
        </DropdownPortal>
      ),
      className: 'justify-center',
    },
    {
      key: 'Data de moderação',
      column: (
        <DropdownPortal
          options={orderByModeratedAt}
          controller={false}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            actions.removeProductsFilters('orderBy')
          }}
          confirmButtonFunction={() => {
            if (productsFilters.orderBy?.moderatedAt) {
              actions.updateProductsFilters({
                orderBy: {
                  moderatedAt: productsFilters.orderBy.moderatedAt,
                },
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Data de moderação</div>
        </DropdownPortal>
      ),
      className: 'justify-center',
    },
    {
      column: 'Ações',
      className: 'justify-center',
    },
  ]

  const rows = data?.data?.map((item) => [
    {
      item: (
        <div className="w-full min-w-[136px]">
          <ProductTooltip product={item.product} />
        </div>
      ),
    },
    {
      item: (
        <div className="w-full min-w-[136px]">
          {new Date(item.createdAt).toLocaleDateString('pt-BR', {
            timeZone: 'UTC',
          })}
        </div>
      ),
    },
    {
      item: (
        <div className="w-full min-w-[136px]">
          <p>{item?.owner}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="w-full min-w-[136px]">
          <p>{formatCurrency(item.price, 'BRL')}</p>
        </div>
      ),
    },
    {
      item: <StatusBadge status={item.status} />,
      className: 'justify-center',
    },
    {
      item: item?.pendingModeration ? <StatusBadge status={'pendingModeration'} /> : '-',
      className: 'justify-center text-center',
    },
    {
      item: (
        <div className="w-full min-w-[136px]">
          <p className="text-center">{item.salesCount}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="w-full min-w-[136px]">
          <p className="text-center">
            {item?.firstSaleAt
              ? new Date(item.firstSaleAt).toLocaleDateString('pt-BR', {
                  timeZone: 'UTC',
                })
              : '-'}
          </p>
        </div>
      ),
    },
    {
      item: (
        <div className="w-full min-w-[136px]">
          <p className="text-center">
            {item?.moderatedAt
              ? new Date(item.moderatedAt).toLocaleDateString('pt-BR', {
                  timeZone: 'UTC',
                })
              : '-'}
          </p>
        </div>
      ),
    },
    {
      item: (
        <div className="w-full min-w-[136px]">
          <ButtonOpenModerationDrawer
            product={{
              id: item.id,
              product: item.product,
              status: item.status,
              productList: data?.data,
            }}
          />
        </div>
      ),
    },
  ])

  if (isLoading || isPendingAggregators) {
    return (
      <LayoutContainer
        title="Moderação de produtos"
        description="Veja os produtos cadastrados na plataforma aguardando moderação"
      >
        <div className="m-auto min-h-screen w-full max-w-[1920px] pb-10">
          <div className="flex justify-between gap-5 px-6 pt-7 text-gree">
            <Skeleton className="h-[118px] w-full" />
            <Skeleton className="h-[118px] w-full" />
            <Skeleton className="h-[118px] w-full" />
            <Skeleton className="h-[118px] w-full" />
          </div>
          <div className="flex w-full flex-col gap-12 px-6 pt-24">
            <p className="pl-5 font-semibold text-2xl text-black-base">
              Produtos pendentes de aprovação
            </p>
            <div className="flex w-full flex-col gap-[14px]">
              <Skeleton className="h-[400px] w-full" />
            </div>
          </div>
        </div>
      </LayoutContainer>
    )
  }

  return (
    <ModerationProvider>
      <LayoutContainer
        title="Moderação de produtos"
        description="Veja os produtos cadastrados na plataforma aguardando moderação"
      >
        <div className="m-auto min-h-screen w-full max-w-[1920px] pb-10">
          <div className="flex justify-between gap-5 px-6 pt-1 text-gree">
            <Card
              title="Produtos para moderar"
              value={dataAggregators?.pendingModeration}
              onClick={() =>
                actions.updateProductsFilters({
                  ...productsFilters,
                  status: productsFilters.status ? [...productsFilters.status] : undefined,
                  pendingModeration: !productsFilters.pendingModeration,
                  page: 1,
                })
              }
              active={productsFilters.pendingModeration!}
              color="text-[#b8b800]"
            />
            <Card
              title="Pendentes"
              value={dataAggregators?.pending}
              onClick={() => handleCardClick('pending')}
              active={activeStatus.includes('pending')}
              color="text-[#c2410c]"
            />
            <Card
              title="Aprovados"
              value={dataAggregators?.approved}
              onClick={() => handleCardClick('approved')}
              active={activeStatus.includes('approved')}
              color="text-[#3A9020]"
            />
            <Card
              title="Recusados"
              value={dataAggregators?.refused}
              onClick={() => handleCardClick('refused')}
              active={activeStatus.includes('refused')}
              color="text-[#A81914]"
            />
            <Card
              title="Bloqueados"
              value={dataAggregators?.blocked}
              onClick={() => handleCardClick('blocked')}
              active={activeStatus.includes('blocked')}
              color="text-gray-600"
            />
          </div>
          <div className="flex w-full flex-col gap-12 px-6 pt-10">
            <p className="pl-5 font-semibold text-2xl text-black-base">
              Produtos pendentes de aprovação
            </p>

            <TableBoxShadow className="relative rounded-2xl p-4">
              {isFetching && !isLoading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/70">
                  <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-md">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="text-gray-600 text-sm">Carregando...</span>
                  </div>
                </div>
              )}
              <div className="mb-4 ml-auto flex max-h-[40px] max-w-[387px] gap-4 rounded-full border border-gray-200 bg-white px-[14px] py-[10px]">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                  <Search width={20} height={20} className="stroke-black-base" />
                </Input.Adornment>
                <Input.Field
                  className="min-h-full rounded-l-none p-0 shadow-none ring-0"
                  placeholder="Pesquisar"
                  defaultValue={productsFilters.name || ''}
                  onChange={(e) => {
                    debouncedSave(e.target.value)
                  }}
                />
              </div>
              <Table columns={columns} rows={rows || []} />
              {!isLoading && !data?.data.length && (
                <p className="my-4 text-center">Nenhum produto encontrado</p>
              )}
              {data && data.data?.length > 0 && (
                <PaginationStates
                  page={productsFilters.page ?? 1}
                  perPage={productsFilters.perPage ?? 10}
                  onChangePage={(page) =>
                    actions.updateProductsFilters({
                      ...productsFilters,
                      status: productsFilters.status ? [...productsFilters.status] : undefined,
                      page,
                    })
                  }
                  onChangePerPage={(perPage) =>
                    actions.updateProductsFilters({
                      ...productsFilters,
                      status: productsFilters.status ? [...productsFilters.status] : undefined,
                      perPage,
                    })
                  }
                  limitPages={data.meta.countPages}
                />
              )}
            </TableBoxShadow>
          </div>
        </div>
      </LayoutContainer>
    </ModerationProvider>
  )
}

export const Route = createFileRoute('/_auth/products/')({
  component: ProductsPage,
})
