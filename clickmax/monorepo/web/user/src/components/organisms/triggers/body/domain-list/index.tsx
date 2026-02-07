import { Badge, Button, Dropdown, Skeleton } from '@clickmax/ui'
import { Plus, ShoppingCartSimple } from '@phosphor-icons/react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Table from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import {
  useListPostmarkDomainsQuery,
  useListSenderSignaturesQuery,
} from '@/services/hermes/use-hermes-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { ChevronRight } from '@/shared/ui/icons'
import {
  openExceededModal,
  openExistingDomainModal,
  openSenderEmailModal,
} from '@/store/modals/open-modals'
import Empty from '../empty'

export default function DomainList() {
  const navigate = useNavigate()

  const [expandedDomainName, setExpandedDomainName] = useState<string | null>(null)

  const { t: translations } = useTranslation()
  const t = translations('Triggers', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const { data: user } = useUserQuery()
  const { data: domains, isLoading: domainsLoading } = useListPostmarkDomainsQuery({
    page: 1,
    perPage: 999,
    postmarkVerified: true,
  })
  const {
    data: senderSignatures,
    isLoading: sendersLoading,
    refetch: refetchSignatures,
  } = useListSenderSignaturesQuery({
    page: 1,
    perPage: 999,
    domainNames: expandedDomainName ? [expandedDomainName] : [],
  })

  const isUserFreemium = user?.access?.features?.plan_type === 'freemium'

  const statusMap = () => ({
    connected: <Badge colorScheme="green">{t.Tabs.Email.connected}</Badge>,
    pending: <Badge colorScheme="yellow">{t.Tabs.Email.pending}</Badge>,
  })

  const handleExpandDomain = (domainName: string) => {
    if (expandedDomainName === domainName) {
      setExpandedDomainName(null)
      return
    }
    setExpandedDomainName(domainName)
    refetchSignatures()
  }

  const handleConnectDomain = () => {
    if (isUserFreemium) {
      void openExceededModal()
      return
    }
    void openExistingDomainModal()
  }

  const handleBuyDomain = () => {
    if (isUserFreemium) {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/creator/domains/buy`,
    })
  }

  const handleAddSenderEmail = (domainId: string, domainName: string) => {
    if (isUserFreemium) {
      void openExceededModal()
      return
    }
    void openSenderEmailModal(domainId, domainName)
  }

  if (domainsLoading || sendersLoading) {
    return <Skeleton className="flex min-h-screen min-w-full rounded-2xl" />
  }

  if (!domains || !domains.data.length) {
    return <Empty />
  }

  return (
    <div
      className="flex min-w-full flex-col items-center justify-center rounded-2xl p-6 mix-blend-plus-darker"
      style={{
        background:
          'radial-gradient(67.98% 181.67% at 51.89% 204.48%, rgba(254,255,228,0.24) 0%, rgba(212,255,0,0) 100%), #EFF1F2',
      }}
    >
      <div className="mb-4 flex w-full flex-col items-center justify-between gap-4 xl:flex-row">
        <p className="-tracking-[0.1px] w-full text-center font-bold font-plus-jakarta-sans text-neutral-900 text-xl leading-[120%] xl:text-start">
          {t.Tabs.Email.listTitle}
        </p>

        <div className="flex w-full min-w-fit flex-col items-center justify-center gap-[10px] self-start lg:flex-row xl:w-fit">
          <Button
            onClick={handleBuyDomain}
            variant="outlined"
            className="!border-white/70 flex max-h-10 min-w-fit items-center justify-center gap-4 border bg-[#FAFAFA] font-medium hover:bg-white/70"
          >
            {t.Tabs.Email.EmptyState.buyDomain}{' '}
            <div className="rounded-full border border-white/10 bg-neutral-900 p-2 shadow-box-shadow">
              <ShoppingCartSimple weight="bold" size={16} className="text-[#d4ff00]" />
            </div>
          </Button>

          <Button
            onClick={handleConnectDomain}
            className="flex max-h-10 min-w-fit items-center justify-center gap-4 font-medium"
          >
            {t.Tabs.Email.EmptyState.connectDomain}{' '}
            <div className="rounded-full border border-white/10 bg-neutral-900 p-2 shadow-box-shadow">
              <Plus weight="bold" size={16} className="text-[#d4ff00]" />
            </div>
          </Button>
        </div>
      </div>

      <div className="flex w-full flex-col items-center justify-center gap-2">
        {domains.data.map((domain) => {
          const columns = [
            {
              column: t.Tabs.Email.senderEmail,
              className: 'flex-1',
            },
            {
              column: t.Tabs.Email.senderName,
              className: 'flex-none max-w-[180px] justify-end text-right',
            },
            {
              column: 'Status',
              className: 'flex-none max-w-[180px] justify-end text-right',
            },
            {
              column: '',
              className: 'flex-none max-w-[135px] justify-end text-right',
            },
          ]

          const rows = senderSignatures?.data.map((sender) => [
            {
              item: <p>{sender.emailAddress}</p>,
              className:
                'flex w-full text-neutral-900 font-inter text-sm font-normal leading-[150%]',
            },
            {
              item: <p>{sender.name}</p>,
              className:
                'max-w-[190px] items-start justify-start flex text-neutral-900 font-inter text-sm font-normal leading-[150%]',
            },
            {
              item: sender.confirmed ? statusMap().connected : statusMap().pending,
              className:
                'max-w-[180px] items-center justify-center flex text-[#000000] font-normal',
            },
            {
              item: (
                <Dropdown.Root>
                  <Dropdown.Trigger>
                    <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                      <Icons.Dots className="h-4 w-4 stroke-[#1f2123]" />
                    </div>
                  </Dropdown.Trigger>
                  <Dropdown.Portal>
                    <Dropdown.Content
                      arrowPadding={500}
                      side="left"
                      sideOffset={5}
                      className="z-30 flex min-w-fit flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
                    >
                      {[
                        {
                          id: 'details',
                          action: () =>
                            void navigate({
                              to: `/${orgSlug}/settings/triggers/edit/email/${sender.id}`,
                            }),
                          label: t.Tabs.Email.editEmail,
                          icon: Icons.Edit,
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
                            className="flex max-w-fit cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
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
                                className={cn('flex-1 text-left font-inter text-[#697077] text-sm')}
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
              ),
              className: 'max-w-[95px] items-end justify-end flex text-[#000000] font-normal',
            },
          ])

          return (
            <div
              key={domain.id}
              className="flex w-full flex-col items-center justify-center rounded-2xl p-4"
              style={{
                background:
                  'linear-gradient(0deg, var(--neutrals-alpha-light-alpha-light-16, rgba(255, 255, 255, 0.16)) 0%, var(--neutrals-alpha-light-alpha-light-16, rgba(255, 255, 255, 0.16)) 100%), var(--neutrals-lighter, #F4F5F5)',
              }}
            >
              <div
                onClick={() => handleExpandDomain(domain.domainName)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleExpandDomain(domain.domainName)
                  }
                }}
                className="flex w-full max-w-full cursor-pointer items-center justify-between gap-20 overflow-auto"
              >
                <div className="flex items-center justify-center gap-4">
                  <ChevronRight
                    width={16}
                    height={16}
                    className={cn(
                      'text-[#3A3D41] transition-transform duration-200 ease-in-out',
                      expandedDomainName === domain.domainName ? 'rotate-90' : '',
                    )}
                  />
                  <p className="-tracking-[0.075px] font-bold font-plus-jakarta-sans text-[#000000] text-[15px]">
                    {domain.name}
                  </p>
                </div>

                <div className="flex w-fit items-center justify-center">
                  <div className="flex min-w-[180px] flex-col items-start justify-start gap-2 px-4 py-2">
                    <p className="font-bold font-inter text-[#989EA4] text-sm leading-[150%]">
                      {t.Tabs.Email.provider}
                    </p>
                    <p className="font-inter font-normal text-neutral-900 text-sm leading-[150%]">
                      Postmark
                    </p>
                  </div>

                  <div className="flex min-w-[180px] flex-col items-start justify-start gap-2 px-4 py-2">
                    <p className="font-bold font-inter text-[#989EA4] text-sm leading-[150%]">
                      {t.Tabs.Email.added}
                    </p>
                    <p className="font-inter font-normal text-neutral-900 text-sm leading-[150%]">
                      {new Date(domain.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex min-w-[180px] flex-col items-start justify-start gap-2 px-4 py-2">
                    <p className="font-bold font-inter text-[#989EA4] text-sm leading-[150%]">
                      {t.Tabs.Email.status}
                    </p>
                    {domain.postmarkVerified ? statusMap().connected : statusMap().pending}
                  </div>

                  <Dropdown.Root>
                    <Dropdown.Trigger>
                      <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                        <Icons.Dots className="h-4 w-4 stroke-[#1f2123]" />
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
                            id: 'details',
                            action: () =>
                              void navigate({
                                to: `/${orgSlug}/creator/domains/${domain.id}`,
                              }),
                            label: t.Tabs.Email.domainConfig,
                            icon: Icons.Edit,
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

              {expandedDomainName === domain.domainName && (
                <div className="flex w-full xl:pl-[34px]">
                  <div className="mt-4 flex w-full flex-col items-center justify-center gap-4 border-[#E0E0E0] border-t pt-4">
                    <Table columns={columns} rows={rows ?? []} />

                    <Button
                      onClick={() => handleAddSenderEmail(domain.id, domain.domainName)}
                      variant="outlined"
                      className="flex max-h-10 items-center justify-center gap-4 bg-[#FAFAFA] hover:bg-white/70"
                    >
                      <Plus weight="bold" size={16} className="text-[#313335]" />
                      {t.Tabs.Email.addSenderEmail}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
