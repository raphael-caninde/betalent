import type {
  GetClientActivities2xxDataItem,
  GetClientDetails2xxTransactionsItem,
} from '@clickmax/admin-sdk'
/* eslint-disable check-file/folder-naming-convention */

import { Button, Skeleton, Tabs } from '@clickmax/ui'
import { createFileRoute, useParams } from '@tanstack/react-router'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { useAdminLogin } from '@/entities/login/user-login-query'
import {
  useClientActivitiesQuery,
  useClientDetailsQuery,
} from '@/entities/projects/model/use-list-clients-query'
import Timeline from '@/features/timeline'
import { formatCurrency } from '@/shared/lib/formatters'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion'
import { ActionDot, Chart, Invoice, Package, User } from '@/shared/ui/icons'
import LayoutContainer from '@/shared/ui/layout-container'
import Table from '@/shared/ui/table'
import { appToast } from '@/shared/ui/toast'

type TabActive = 'products' | 'activities'

type Item = { title: string; content: ReactNode; icon: ReactNode }
type ProductItem = {
  product: {
    id: string
    name: string
  }
  transactions: GetClientDetails2xxTransactionsItem[]
}

const getInitials = (name?: string) => {
  if (!name) return ''
  const names = name.split(' ')
  const firstTwo = names.slice(0, 2)
  return firstTwo.map((n: string) => n.charAt(0).toUpperCase()).join('')
}

const Item = ({ title, content, icon }: Item) => {
  return (
    <div className="flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white stroke-[#313335]">
        {icon}
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="font-medium text-gray-500 text-xs">{title}</p>
        <p className="font-medium text-black-base text-sm">{content}</p>
      </div>
    </div>
  )
}

const groupTransactionsByProduct = (transactions: GetClientDetails2xxTransactionsItem[] = []) => {
  return transactions.reduce(
    (acc, transaction) => {
      const existingProduct = acc.find((item) => item.product.id === transaction.product)

      if (existingProduct) {
        existingProduct.transactions.push(transaction)
      } else {
        acc.push({
          product: {
            id: transaction.product,
            name: transaction.productName,
          },
          transactions: [transaction],
        })
      }

      return acc
    },
    [] as Array<ProductItem>,
  )
}

const ProductItem = ({ transaction }: { transaction: ProductItem }) => {
  const columns = [
    {
      column: <div />,
      visible: true,
      ignore: true,
    },
    {
      column: 'Data',
    },
    {
      column: 'Oferta',
    },
    {
      column: 'Valor',
    },
    {
      column: 'Forma',
    },
    {
      column: 'Status',
    },
  ]

  const rows = transaction?.transactions?.map((item) => {
    const date = new Date(item.createdAt)

    const formattedDate = date.toLocaleDateString('pt-BR')
    const formattedTime = date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })

    return [
      {
        id: item.offer,
        item: <div />,
      },
      {
        id: 2,
        item: (
          <div className="flex w-full flex-col">
            <span className="text-[#262626] text-xs">{formattedDate}</span>
            <span className="text-[#989EA4] text-xs">{formattedTime}</span>
          </div>
        ),
      },
      {
        id: 3,
        item: (
          <div className="w-full">
            <span className="text-[#1F2123] text-sm leading-tight">{item.offerName}</span>
          </div>
        ),
      },
      {
        id: 4,
        item: (
          <div className="w-full">
            <span className="text-[#1F2123] text-sm leading-tight">
              {formatCurrency(item.value, 'BRL')}
            </span>
          </div>
        ),
      },
      {
        id: 5,
        item: (
          <div className="w-full">
            <span className="text-[#1F2123] text-sm leading-tight">{item.type}</span>
          </div>
        ),
      },
      {
        id: 5,
        item: (
          <div className="w-full">
            <div className="w-fit rounded-[122px] bg-[#FFF9BF] px-2 py-1">
              <span className="font-medium text-[#1F2123] text-xs leading-none tracking-tight">
                {item.status}
              </span>
            </div>
          </div>
        ),
      },
    ]
  })

  return (
    <AccordionItem
      key={transaction.product.id}
      value={transaction.product.id}
      className="flex h-full w-full flex-col overflow-auto rounded-lg border-0 bg-[#f8f9fa] p-0"
    >
      <AccordionTrigger className="p-6">
        <div className="flex flex-1 items-center justify-between">
          <div className="flex flex-1 flex-col gap-1">
            <span className="font-manrope font-semibold text-[#1C2024] text-xl">
              {transaction.product.name}
            </span>

            <span className="text-[#80838D] text-xs">{`Total de ${transaction.transactions?.length} transações`}</span>
          </div>

          <div className="mr-2 hidden h-7 w-7 items-center justify-center rounded-[122px] bg-neutral-50 bg-opacity-80 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)]">
            <ActionDot className="h-4 w-4" />
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="p-6 pt-0">
        <Table columns={columns} rows={rows} isCheckbox />
      </AccordionContent>
    </AccordionItem>
  )
}

const ClientIdPage = () => {
  const params = useParams({ strict: false })
  const [tabActive, setTabActive] = useState<TabActive>('products')
  const activitiesContainerRef = useRef<HTMLDivElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [allActivities, setAllActivities] = useState<GetClientActivities2xxDataItem[]>([])
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const { mutateAsync: login, isPending, error } = useAdminLogin()

  const { isLoading, data } = useClientDetailsQuery({
    clientId: params.clientId,
  })

  const { data: activitiesData, isLoading: isLoadingActivities } = useClientActivitiesQuery(
    { clientId: params.clientId },
    { page: currentPage, limit: 10 },
  )

  const hasNextPage = activitiesData?.meta ? currentPage < activitiesData.meta.totalPages : false

  const fetchNextPage = useCallback(() => {
    if (!hasNextPage || isLoadingActivities || isLoadingMore) return

    setIsLoadingMore(true)
    setCurrentPage((prev) => prev + 1)
  }, [hasNextPage, isLoadingActivities, isLoadingMore])

  useEffect(() => {
    if (activitiesData?.data && !isLoadingActivities) {
      setAllActivities((prev) => {
        const newData = activitiesData.data.filter(
          (item) =>
            !prev.some(
              (existing) =>
                existing.date === item.date &&
                existing.info === item.info &&
                existing.type === item.type,
            ),
        )
        return [...prev, ...newData]
      })
      setIsLoadingMore(false)
    }
  }, [activitiesData, isLoadingActivities])

  const handleScroll = useCallback(() => {
    if (!activitiesContainerRef.current || !hasNextPage || isLoadingActivities || isLoadingMore)
      return

    const container = activitiesContainerRef.current
    const { scrollTop, scrollHeight, clientHeight } = container
    const threshold = 100 // pixels do fundo

    if (scrollHeight - scrollTop - clientHeight <= threshold) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isLoadingMore, isLoadingActivities])

  useEffect(() => {
    const currentRef = activitiesContainerRef.current
    if (tabActive === 'activities' && currentRef) {
      currentRef.addEventListener('scroll', handleScroll)
      return () => {
        currentRef.removeEventListener('scroll', handleScroll)
      }
    }
    return undefined
  }, [tabActive, handleScroll])

  async function handleAccessUserAccount() {
    if (!data?.contactInfo.email) {
      alert('E-mail do cliente não disponível.')
      return
    }

    try {
      await login({ email: data.contactInfo.email })
    } catch (_err) {
      appToast.error({
        title: 'Erro',
        description: error?.message || 'Aconteceu um erro',
      })
    }
  }

  if (isLoading) {
    return (
      <LayoutContainer
        breadcrumb={[
          {
            label: 'Voltar',
            link: '/clients',
          },
        ]}
        title="Histórico do Cliente"
      >
        <Skeleton className="h-[500px] w-full pb-10" />
      </LayoutContainer>
    )
  }

  const transactions = groupTransactionsByProduct(data?.transactions)

  return (
    <LayoutContainer
      breadcrumb={[
        {
          label: 'Voltar',
          link: '/clients',
        },
      ]}
      title="Histórico do Cliente"
    >
      <div className="m-auto flex min-h-screen w-full max-w-[1920px] flex-col gap-8 pb-10">
        <div className="mx-0 flex w-full items-center justify-between px-8">
          <div className="flex flex-1 items-center gap-4">
            <div className="flex aspect-square h-28 w-28 items-center justify-center rounded-full bg-[#F0F0F3] outline outline-1 outline-[#E8E8EC] outline-offset-[-1px]">
              <span className="font-semibold text-[#1C2024] text-xl">
                {getInitials(data?.contactInfo.name)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-bold text-3xl text-[#262626]">{data?.contactInfo.name}</span>
              <span className="font-bold text-[#0ea5e9] text-base">{data?.contactInfo.email}</span>
              <span className="font-medium text-[#1C2024] text-sm">
                {data?.contactInfo.address}
              </span>
            </div>
          </div>

          <div className="flex gap-8">
            <Button
              className="min-w-[208px]"
              variant="outlined"
              onClick={() => void handleAccessUserAccount()}
              disabled={isLoading || isPending}
            >
              {isPending ? 'Carregando...' : 'Acessar conta do usuário'}
            </Button>
            <Button className="min-w-[208px]">Gerenciar cliente</Button>
          </div>
        </div>

        <div className="flex w-full items-start gap-6">
          <div className="flex w-full max-w-[400px] flex-col gap-6 rounded-lg bg-white p-6">
            <div className="cm-box flex flex-col gap-6 bg-[#f8f9fa]">
              <p className="font-bold text-[#1C2024] text-base">Detalhes do Contato</p>

              <div className="flex flex-col gap-2.5">
                <Item icon={<User />} title="Nome" content={data?.contactInfo.name || 'N/A'} />
                <Item icon={<User />} title="E-mail" content={data?.contactInfo.email || 'N/A'} />
                <Item icon={<User />} title="Celular" content={data?.contactInfo.phone || 'N/A'} />
                <Item
                  icon={<User />}
                  title="Data de nascimento"
                  content={data?.contactInfo.birthDate || 'N/A'}
                />
                <Item
                  icon={<User />}
                  title="Endereço cadastrado"
                  content={data?.contactInfo.address || 'N/A'}
                />
              </div>
            </div>

            <div className="cm-box flex flex-col gap-6 bg-[#f8f9fa]">
              <p className="font-bold text-[#1C2024] text-base">Etiquetas</p>

              <div className="flex flex-wrap gap-2.5">
                {data?.tags.map((tag, index) => (
                  <div
                    key={index}
                    className="flex rounded-[122px] bg-[#1C2024] px-3.5 py-1.5 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-1 outline-white/10 outline-offset-[-1px]"
                  >
                    <span className="font-medium text-[#f9fafb] text-xs">{tag.tagName}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="cm-box flex flex-col gap-6 bg-[#f8f9fa]">
              <p className="font-bold text-[#1C2024] text-base">Listas</p>

              <div className="flex flex-wrap gap-2.5">
                {data?.lists.map((list, index) => (
                  <div
                    key={index}
                    className="flex rounded-[122px] bg-[#1C2024] px-3.5 py-1.5 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-1 outline-white/10 outline-offset-[-1px]"
                  >
                    <span className="font-medium text-[#f9fafb] text-xs">{list.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-6 rounded-lg bg-white p-6">
            <Tabs.TabsGroup className="flex-1">
              <Tabs.TabItem active={tabActive === 'products'}>
                <button type="button" onClick={() => setTabActive('products')}>
                  <p>Produtos</p>
                </button>
              </Tabs.TabItem>
              <Tabs.TabItem active={tabActive === 'activities'}>
                <button type="button" onClick={() => setTabActive('activities')}>
                  <p>Histórico de Atividades</p>
                </button>
              </Tabs.TabItem>
            </Tabs.TabsGroup>

            {tabActive === 'products' && (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex w-full items-center justify-between rounded-2xl bg-white p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-[#262626] text-lg">
                        {formatCurrency(data?.insights?.ltv ?? 0, 'BRL')}
                      </span>
                      <span className="text-[#6b7280] text-sm leading-tight">LTV</span>
                    </div>

                    <div className="relative h-12 w-12 rounded-full bg-gradient-to-br from-20% from-[#FCFCFD] to-80% to-[#D9D9E0]">
                      <div className="absolute top-0 left-0 h-12 w-12 rounded-full bg-[radial-gradient(ellipse_93.95%_51.57%_at_69.21%_110.71%,_rgba(254,_255,_228,_0.20)_0%,_rgba(212,_255,_0,_0)_100%)] opacity-60" />
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 flex h-8 w-8 items-center justify-center overflow-hidden rounded-[999px] bg-[#FCFCFD] shadow-[0px_1px_4px_0px_rgba(28,32,36,0.15),_0px_6px_12px_0px_rgba(28,32,36,0.08),_inset_0px_1.5px_0px_0px_rgba(255,255,255,1.00)] outline outline-[1.50px] outline-opacity-10 outline-white">
                        <Chart className="w-6" />
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full items-center justify-between rounded-2xl bg-white p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-[#262626] text-lg">
                        {data?.insights?.transactionCount}
                      </span>
                      <span className="text-[#6b7280] text-sm leading-tight">Compras</span>
                    </div>

                    <div className="relative h-12 w-12 rounded-full bg-gradient-to-br from-20% from-[#FCFCFD] to-80% to-[#D9D9E0]">
                      <div className="absolute top-0 left-0 h-12 w-12 rounded-full bg-[radial-gradient(ellipse_93.95%_51.57%_at_69.21%_110.71%,_rgba(254,_255,_228,_0.20)_0%,_rgba(212,_255,_0,_0)_100%)] opacity-60" />
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 flex h-8 w-8 items-center justify-center overflow-hidden rounded-[999px] bg-[#FCFCFD] shadow-[0px_1px_4px_0px_rgba(28,32,36,0.15),_0px_6px_12px_0px_rgba(28,32,36,0.08),_inset_0px_1.5px_0px_0px_rgba(255,255,255,1.00)] outline outline-[1.50px] outline-opacity-10 outline-white">
                        <Package className="w-6" />
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full items-center justify-between rounded-2xl bg-white p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-[#262626] text-lg">
                        {formatCurrency(data?.insights?.averageTransactionValue ?? 0, 'BRL')}
                      </span>
                      <span className="text-[#6b7280] text-sm leading-tight">Ticket Médio</span>
                    </div>

                    <div className="relative h-12 w-12 rounded-full bg-gradient-to-br from-20% from-[#FCFCFD] to-80% to-[#D9D9E0]">
                      <div className="absolute top-0 left-0 h-12 w-12 rounded-full bg-[radial-gradient(ellipse_93.95%_51.57%_at_69.21%_110.71%,_rgba(254,_255,_228,_0.20)_0%,_rgba(212,_255,_0,_0)_100%)] opacity-60" />
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 flex h-8 w-8 items-center justify-center overflow-hidden rounded-[999px] bg-[#FCFCFD] shadow-[0px_1px_4px_0px_rgba(28,32,36,0.15),_0px_6px_12px_0px_rgba(28,32,36,0.08),_inset_0px_1.5px_0px_0px_rgba(255,255,255,1.00)] outline outline-[1.50px] outline-opacity-10 outline-white">
                        <Invoice className="w-6" />
                      </div>
                    </div>
                  </div>
                </div>

                <span className="font-semibold text-[#262626] text-xl">
                  Histórico de Transações
                </span>

                <Accordion
                  type="multiple"
                  className="flex w-full flex-col gap-5"
                  defaultValue={[transactions[0]?.product?.id || '']}
                >
                  {transactions.map((transaction) => (
                    <ProductItem key={transaction.product.id} transaction={transaction} />
                  ))}
                </Accordion>
              </div>
            )}

            {tabActive === 'activities' && (
              <div
                ref={activitiesContainerRef}
                className="flex h-[600px] flex-col overflow-y-auto rounded-lg bg-[#f8f9fa] p-6"
                style={{ overflowY: 'auto', height: '600px' }}
                onScroll={handleScroll}
              >
                {allActivities.length > 0 ? (
                  <Timeline data={allActivities} />
                ) : !isLoadingActivities ? (
                  <div className="py-4 text-center text-gray-500">Nenhuma atividade encontrada</div>
                ) : null}

                {(isLoadingActivities || isLoadingMore) && (
                  <div className="flex justify-center py-4">
                    <div className="h-8 w-8 animate-spin rounded-full border-sky-500 border-t-2 border-b-2" />
                  </div>
                )}

                {!hasNextPage && allActivities.length > 0 && (
                  <div className="py-4 text-center text-gray-500 text-sm">
                    Não há mais atividades para carregar
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </LayoutContainer>
  )
}

export const Route = createFileRoute('/_auth/clients/$clientId')({
  component: ClientIdPage,
})
