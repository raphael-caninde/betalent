import { Badge, Dropdown } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import type { DomainsListResponse } from '@/services/domains/domains-contracts'
import { cn } from '@/shared/lib/classnames'

export type MessageRow = {
  item: JSX.Element | string
  className?: string
}[]

export function useDomainRows(domains: DomainsListResponse | undefined): MessageRow[] | undefined {
  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('Domains.Table', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return domains?.data?.map((domain, index) => [
    {
      item: (
        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Tooltip message={t.link} side="top" open={openTooltip[index] || false}>
              <button
                type="button"
                onClick={() => handleTooltipCopy(`https://${domain.name}`, index)}
              >
                <Icons.Copy className="stroke-[#03A0F0]" />
              </button>
            </Tooltip>
            <Tooltip
              message={`https://${domain.name}`}
              side="top"
              delayDuration={100}
              className="w-min"
            >
              <a
                className="max-w-[424px] truncate text-left text-[#03A0F0]"
                href={`https://${domain.name}`}
                target="_blank"
                rel="noreferrer"
              >
                {domain.name}
              </a>
            </Tooltip>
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
                    label: t.config,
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
                        <span className={cn('flex-1 text-left font-inter text-[#697077] text-sm')}>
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
      ),
      className:
        'w-full min-w-[316px] border-[#EFF1F2] border-r-2 sm:sticky sm:left-0 sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      item: (() => {
        switch (domain.status) {
          case 'connected':
            return <Badge colorScheme="green">{t.connected}</Badge>
          case 'connecting':
            return <Badge colorScheme="blue">{t.connecting}</Badge>
          default:
            return <Badge colorScheme="gray">{t.disconnected}</Badge>
        }
      })(),
      className: 'max-w-[184px] min-w-[184px] sm:rounded-l-[4px] pl-8',
    },
    {
      item: <p className="capitalize">{domain.origin}</p>,
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      item: <div className="max-w-[200px] truncate">{domain.projectName}</div>,
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      item: format(domain.createdAt, 'dd/MM/yyyy'),
      className: 'max-w-[162px] min-w-[162px]',
    },
  ])
}
