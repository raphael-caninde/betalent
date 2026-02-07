import type { ListMobileSessions2xxItem } from '@clickmax/temis-sdk'
import { Dropdown, Spinner } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export type MobileRow = {
  item: JSX.Element
  className?: string
}[]

export function useMobileRows(
  devices: ListMobileSessions2xxItem[] | undefined,
): MobileRow[] | undefined {
  const { t: translations } = useTranslation()
  const t = translations('ConnectApp', {
    returnObjects: true,
  })

  const { useDisconnectMobileSession } = temisRepository
  const { isPending, mutateAsync } = useDisconnectMobileSession()

  async function handleDisconnect(id: string) {
    try {
      await mutateAsync({ sessionId: id })
      queryClient.invalidateQueries({ queryKey: ['mobile', 'sessions'] })
      appToast.success({
        title: t.Toast.Success.title,
        description: '',
      })
    } catch (_error: any) {
      appToast.error({
        title: t.Toast.Error.title,
        description: '',
      })
    }
  }

  const { orgSlug } = useRouterHook()

  function menu(device: ListMobileSessions2xxItem) {
    return [
      {
        id: 'menu-edit',
        href: `/${orgSlug}/settings/${device.id}/edit`,
        label: t.Table.Actions.edit,
        icon: IconsAtoms.Edit,
        close: true,
        show: false,
      },
      {
        id: 'menu-delete',
        action: () => {
          void handleDisconnect(device.id)
        },
        label: t.Table.Actions.remove,
        icon: IconsAtoms.Delete,
        danger: true,
        close: true,
        show: true,
      },
    ]
  }

  return devices?.map((device) => {
    return [
      {
        item: (
          <div className="flex w-full items-center justify-between">
            <div className="flex flex-col gap-2">
              <span className="font-inter font-semibold text-[#1F2123] text-base leading-tight">
                {device.deviceName}
              </span>
            </div>
            <Dropdown.Root>
              <Dropdown.Trigger>
                <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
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
                  {menu(device).map((item) => {
                    const Component = item.href ? 'a' : 'button'

                    const options = {
                      href: item.href || null,
                    }

                    if (!item.show) {
                      return
                    }

                    return (
                      <Dropdown.Item
                        key={item.id}
                        className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                        onSelect={(e) => {
                          if (item.action && !isPending) {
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
                            {isPending && item.id === 'menu-make-template' ? (
                              <Spinner />
                            ) : (
                              <item.icon
                                className={cn('h-4 w-4 stroke-[#697077]', {
                                  'stroke-[#C5004C]': item.danger,
                                })}
                              />
                            )}
                          </div>
                          <span
                            className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                              'text-[#C5004C]': item.danger,
                            })}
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
        ),
        className:
          'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
        noLink: true,
      },
      {
        item: (
          <div
            className="flex w-fit rounded-[999px] px-3 py-2 text-center font-inter font-medium text-[10px] leading-none"
            style={{
              backgroundColor: '#F4F5F5',
              color: '#1F2123',
            }}
          >
            {device.deviceKind}
          </div>
        ),
        className: 'w-[140px] min-w-[140px]',
      },
    ]
  })
}
