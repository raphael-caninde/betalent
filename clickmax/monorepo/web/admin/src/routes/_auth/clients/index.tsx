/* eslint-disable check-file/folder-naming-convention */

import { Button, Dropdown, Icons, Input, Skeleton } from '@clickmax/ui'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { debounce } from 'lodash'
import { useCallback, useEffect, useState } from 'react'
import { nameOrderList, statusList } from '@/entities/projects/lib/filter-list'
import { useListClientsQuery } from '@/entities/projects/model/use-list-clients-query'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import {
  openBlockUsersModal,
  openClientsFilterDrawer,
  openColumnsDrawer,
  openImportCSVModal,
} from '@/features/lib/open-clients-actions-modal'
import { formatCurrency } from '@/shared/lib/formatters'
import Checkbox from '@/shared/ui/checkbox'
import DropdownPortal from '@/shared/ui/dropdown-portal'
import { CloudUpload, Columns as ColumnsIcon, Search } from '@/shared/ui/icons'
import LayoutContainer from '@/shared/ui/layout-container'
import PaginationStates from '@/shared/ui/pagination-states'
import RadioGroup from '@/shared/ui/radio-group'
import Table from '@/shared/ui/table'
import { TableBoxShadow } from '@/shared/ui/table-box-shadow'
import Tooltip from '@/shared/ui/tooltip'

function EmailTooltip({ email }: { email: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <Tooltip message={email} open={open}>
        <p className="max-w-28 truncate font-medium text-gray-500 text-sm">{email}</p>
      </Tooltip>
    </div>
  )
}

const ProjectsPage = () => {
  const [masterCheckbox, setMasterCheckbox] = useState(false)
  const navigate = useNavigate()

  const {
    actions,
    snapshot: { clientsFilters, allChecked, tableClients, clients, visibleColumns },
  } = useModeration()

  const { isLoading, data } = useListClientsQuery(clientsFilters)

  useEffect(() => {
    setMasterCheckbox(allChecked)
  }, [allChecked])

  const orderBy = [
    {
      component: (
        <RadioGroup
          optionClass="mb-0 gap-2 cursor-pointer p-2"
          itemsClass="items-center justify-center"
          textClass="!text-sm !text-subtitle"
          itens={nameOrderList}
          value={clientsFilters.order ?? ''}
          onChange={(order) => {
            actions.resetAllClients()
            actions.updateClientsFilters({
              order: order as 'asc' | 'desc',
            })
          }}
          className="w-full"
        />
      ),
    },
  ]

  const statusBy = [
    {
      component: (
        <RadioGroup
          optionClass="mb-0 gap-2 cursor-pointer p-2"
          itemsClass="items-center justify-center"
          textClass="!text-sm !text-subtitle"
          itens={statusList}
          value={clientsFilters.statusFilter ?? ''}
          onChange={(status) => {
            actions.resetAllClients()
            actions.updateClientsFilters({
              statusFilter: status as 'blocked' | 'all' | 'non-blocked',
            })
          }}
          className="w-full"
        />
      ),
    },
  ]

  const allColumns = [
    {
      key: 'checkbox',
      column: (
        <div>
          <Checkbox
            id="first-check"
            label=""
            containerClass="gap-0"
            checked={masterCheckbox}
            onCheckedChange={() => {
              if (masterCheckbox && tableClients.length > 0) {
                actions.resetAllClients()
                return
              }
              if (!masterCheckbox) {
                actions.setAllClients(data?.data)
              }
            }}
          />
        </div>
      ),
      visible: true,
      ignore: true,
      className: 'w-fit',
    },
    {
      key: 'Nome',
      column: (
        <DropdownPortal
          options={orderBy}
          controller={false}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            actions.removeClientsFilters('order')
          }}
          confirmButtonFunction={() => {
            if (clientsFilters.order) {
              actions.updateClientsFilters({
                order: clientsFilters.order,
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Nome</div>
        </DropdownPortal>
      ),
    },
    {
      key: 'Telefone',
      column: 'Telefone',
    },
    {
      key: 'Faturamento',
      column: 'Faturamento',
    },
    {
      key: 'Quantidade leads',
      column: 'Quantidade de leads',
    },
    {
      key: 'Funis criados',
      column: 'Funis criados',
    },
    {
      key: 'Mensagens',
      column: 'Mensagens',
    },
    {
      key: 'Números de acessos',
      column: 'Números de acessos',
    },
    {
      key: 'Status',
      column: (
        <DropdownPortal
          options={statusBy}
          controller={false}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            actions.updateClientsFilters({
              statusFilter: 'non-blocked',
            })
            actions.resetAllClients()
          }}
          confirmButtonFunction={() => {}}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Status</div>
        </DropdownPortal>
      ),
    },
  ]

  const columns = allColumns.filter((col) => visibleColumns.includes(col.key))

  const debouncedSave = useCallback(
    debounce((value: string) => {
      actions.updateClientsFilters({
        searchTerm: value,
      })
    }, 1000),
    [actions],
  )

  const rows = clients?.data?.map((item) => {
    const allRows = [
      {
        id: 'checkbox',
        item: (
          <Checkbox
            containerClass="gap-0"
            checked={tableClients.includes(item.contactInfo.id)}
            onCheckedChange={(value) => {
              if (!value) {
                actions.removeClient(item.contactInfo.id)
                return
              }
              actions.setTableClients(item.contactInfo.id)
            }}
            label=""
            id={`checkbox-${item.contactInfo.name}`}
          />
        ),
        className: 'w-fit pr-10',
      },
      {
        id: 'Nome',
        item: (
          <div
            className="w-full cursor-pointer"
            onClick={() =>
              void navigate({
                to: `/clients/${item.contactInfo.id}`,
              })
            }
            onKeyDown={() =>
              void navigate({
                to: `/clients/${item.contactInfo.id}`,
              })
            }
          >
            <p className="font-medium text-black-base text-sm">{item.contactInfo.name}</p>
            <EmailTooltip email={item.contactInfo.email} />
          </div>
        ),
      },
      {
        id: 'Telefone',
        item: (
          <div className="w-full">
            <p className="font-medium text-black-base text-sm">{item.contactInfo.phone ?? 'N/A'}</p>
          </div>
        ),
      },
      {
        id: 'Faturamento',
        item: (
          <div className="flex w-full">
            <p className="font-medium text-black-base text-sm">
              {formatCurrency(item.activities.revenue, 'BRL')}
            </p>
          </div>
        ),
      },
      {
        id: 'Quantidade leads',
        item: (
          <div className="flex w-full">
            <p className="font-medium text-black-base text-sm">{item?.activities.totalLeads}</p>
          </div>
        ),
      },
      {
        id: 'Funis criados',
        item: (
          <div className="flex w-full flex-col">
            <p className="font-medium text-black-base text-sm">{item?.activities.sellingFunnels}</p>
          </div>
        ),
      },
      {
        id: 'Mensagens',
        item: (
          <div className="flex w-full flex-col">
            <p className="font-medium text-black-base text-sm">{item?.activities.messagesSent}</p>
          </div>
        ),
      },
      {
        id: 'Números de acessos',
        item: (
          <div className="flex w-full flex-col">
            <p className="font-medium text-black-base text-sm">{item?.activities.pageViews}</p>
          </div>
        ),
      },
      {
        id: 'Status',
        item: (
          <div className="flex w-full">
            <span
              className={`font-medium text-sm ${
                item.status === 'blocked' ? 'text-red-500' : 'text-green-500'
              }`}
            >
              {item.status === 'blocked' ? 'Bloqueado' : 'Ativo'}
            </span>
          </div>
        ),
      },
    ]

    // Filtra as linhas com base nas colunas visíveis
    return allRows.filter((row) => visibleColumns.includes(row.id))
  })

  useEffect(() => {
    if (data) {
      actions.setClients(data)
    }
  }, [data, actions])

  if (isLoading || !data?.data) {
    return (
      <LayoutContainer
        title="Clientes"
        description="Lista com todos clientes Clickmax e opção para acessar a conta de cada usuário"
      >
        <div className="m-auto min-h-screen w-full max-w-[1920px] pb-10">
          <Skeleton className="h-[600px]" />
        </div>
      </LayoutContainer>
    )
  }

  return (
    <LayoutContainer
      title="Clientes"
      description="Lista com todos clientes Clickmax e opção para acessar a conta de cada usuário"
      buttonChildren={
        <Button size="small" onClick={() => void openImportCSVModal()}>
          <div className="flex items-center gap-3">
            Importar usuários freemium
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex items-center justify-center rounded-full p-2">
                <CloudUpload stroke="#1F2123" width={16} height={16} />
              </div>
            </div>
          </div>
        </Button>
      }
    >
      <div className="m-auto min-h-screen w-full max-w-[1920px] pb-10">
        <TableBoxShadow className="mt-10 rounded-2xl px-6 pt-8">
          <div className="flex w-full justify-between pb-6">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-black-base text-lg leading-[120%]">
                  Nossos Clientes
                </p>
                <div className="mr-4 items-center rounded-md border border-gray-300 px-[6px] text-center text-gray-700 text-xs leading-[150%]">
                  {`${data?.meta?.countItens ?? 0} resultado${
                    (data?.meta?.countItens ?? 0) === 1 ? '' : 's'
                  }`}
                </div>
              </div>
              <span className="text-black-base text-sm">Filtre clientes</span>
            </div>
            <div className="flex items-center gap-1" />
          </div>

          <div className="flex w-full justify-between border-gray-200 border-y py-6">
            {tableClients.length > 0 ? (
              <div className="flex max-h-[40px] gap-4 rounded-full border border-gray-200 px-[14px] py-[10px]">
                <Dropdown.Root>
                  <Dropdown.Trigger asChild disabled={clientsFilters.statusFilter === 'all'}>
                    <button
                      type="button"
                      className={`flex items-center justify-center gap-2 ${
                        clientsFilters.statusFilter === 'all'
                          ? 'cursor-not-allowed opacity-50'
                          : 'cursor-pointer'
                      }`}
                    >
                      <Icons.Leads width={20} height={20} color="black" />
                      {tableClients.length > 1 ? <p>Ações em massa</p> : <p>Ações</p>}
                    </button>
                  </Dropdown.Trigger>
                  <Dropdown.Portal>
                    <Dropdown.Content
                      sideOffset={10}
                      align="center"
                      className="z-30 min-w-[80px] gap-6 rounded-lg px-6 py-2"
                    >
                      <Dropdown.Item
                        className="cursor-pointer py-2 hover:font-semibold"
                        onClick={() =>
                          void openBlockUsersModal({
                            isBlocked: clientsFilters.statusFilter === 'blocked',
                          })
                        }
                      >
                        <p className="text-black-base text-sm">
                          {clientsFilters.statusFilter === 'blocked' ? 'Desbloquear' : 'Bloquear'}
                        </p>
                      </Dropdown.Item>

                      {tableClients.length === 1 && (
                        <Dropdown.Item
                          className="cursor-pointer py-2 hover:font-semibold"
                          onClick={() =>
                            void navigate({
                              to: `/clients/${tableClients[0]}`,
                            })
                          }
                        >
                          <p className="text-black-base text-sm">Detalhes</p>
                        </Dropdown.Item>
                      )}
                    </Dropdown.Content>
                  </Dropdown.Portal>
                </Dropdown.Root>
              </div>
            ) : (
              <div />
            )}
            <div className="flex gap-1">
              <div className="flex max-h-[40px] min-w-[387px] gap-4 rounded-full border border-gray-200 bg-white px-[14px] py-[10px]">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                  <Search width={20} height={20} className="stroke-black-base" />
                </Input.Adornment>
                <Input.Field
                  className="min-h-full rounded-l-none p-0 shadow-none ring-0"
                  placeholder="Buscar por email..."
                  onChange={(e) => {
                    debouncedSave(e.target.value)
                  }}
                />
              </div>

              <Button
                className="flex max-h-[40px] items-center gap-1"
                size="small"
                variant="outlined"
                onClick={() => {
                  void openClientsFilterDrawer()
                }}
              >
                <Icons.Filters
                  width={20}
                  height={20}
                  className="stroke-black-base transition-colors"
                />
                Filtros
              </Button>
              <Button
                className="flex max-h-[40px] items-center gap-1"
                size="small"
                variant="outlined"
                onClick={() => {
                  void openColumnsDrawer()
                }}
              >
                <ColumnsIcon
                  width={20}
                  height={20}
                  className="stroke-black-base transition-colors"
                />
                Colunas
              </Button>
            </div>
          </div>

          {rows && rows.length > 0 && (
            <div>
              <Table
                columns={columns}
                rows={rows}
                isCheckbox={visibleColumns.includes('checkbox')}
              />
            </div>
          )}

          {data && data?.data?.length > 0 && (
            <PaginationStates
              page={clientsFilters.page ?? 1}
              perPage={clientsFilters.perPage ?? 10}
              onChangePage={(page) =>
                actions.updateClientsFilters({
                  ...clientsFilters,
                  page,
                })
              }
              onChangePerPage={(perPage) =>
                actions.updateClientsFilters({
                  ...clientsFilters,
                  perPage,
                })
              }
              limitPages={data?.meta?.countPages}
            />
          )}
        </TableBoxShadow>
      </div>
    </LayoutContainer>
  )
}

export const Route = createFileRoute('/_auth/clients/')({
  component: ProjectsPage,
})
