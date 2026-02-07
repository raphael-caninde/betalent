import { Dropdown } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import type { Funnel } from '@/services/funnels/funnels-contract'
import { useListFunnelsQuery } from '@/services/funnels/use-funnels-querys'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import {
  openActiveFunnelModal,
  openDeleteFunnelModal,
  openDuplicateFunnelModal,
  openEditFunnelModal,
  openEditTemplateFunnelModal,
  openExceededModal,
  openShareFunnelModal,
} from '@/store/modals/open-modals'

export function FunnelItem({ funnel }: { funnel: Funnel }) {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Body', { returnObjects: true })
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const { projectSlug, orgSlug } = useRouterHook()
  const { data: dataUser } = useUserQuery()
  const { data: dataFunnels } = useListFunnelsQuery({
    page: 1,
    perPage: 10,
    projectSlug,
  })

  const TOOLTIP_COPY_LINK_INDEX = 1
  const urlEdit = `/${orgSlug}/creator/funnels/${projectSlug}/${funnel.path}/editor`

  const limitReached = dataUser?.access?.features?.funnels
    ? (dataFunnels?.data?.length ?? 0) >= dataUser?.access?.features?.funnels
    : false

  const menu = [
    {
      id: 'menu-copy-link',
      action: () => void handleTooltipCopy(funnel.url || '', 1),
      label: t.Actions.copyLink,
      extra: t.copied,
      extraShow: openTooltip[TOOLTIP_COPY_LINK_INDEX],
      icon: IconsAtoms.Copy,
      close: false,
    },
    {
      id: 'menu-edit',
      href: urlEdit,
      label: t.Actions.edit,
      icon: IconsAtoms.Edit,
      close: true,
    },
    {
      id: 'menu-toggle-active',
      action: () => {
        void openActiveFunnelModal({
          funnel,
        })
      },
      label: t.Actions.activeDisable,
      icon: IconsAtoms.Switch,
      close: true,
    },
    {
      id: 'menu-configuration',
      action: () => {
        if (dataUser?.profile.template) {
          void openEditTemplateFunnelModal({
            funnel,
          })
        } else {
          void openEditFunnelModal({
            funnel,
          })
        }
      },
      label: t.Actions.config,
      icon: IconsAtoms.SettingsGear,
      close: true,
    },
    {
      id: 'menu-share',
      action: () => {
        if (limitReached) {
          void openExceededModal()
          return
        }
        void openShareFunnelModal(funnel?.path)
      },
      label: t.Actions.shared,
      icon: IconsAtoms.Share,
      close: true,
    },
    {
      id: 'menu-duplicate',
      action: () => {
        if (limitReached) {
          void openExceededModal()
          return
        }
        void openDuplicateFunnelModal({
          funnel,
        })
      },
      label: t.Actions.duplicate,
      icon: IconsAtoms.CopyDuplicate,
      close: true,
    },
    {
      id: 'menu-delete',
      action: () => {
        void openDeleteFunnelModal({
          funnel,
        })
      },
      label: t.Actions.delete,
      icon: IconsAtoms.Delete,
      danger: true,
      close: false,
    },
  ]

  return (
    <div className="flex flex-col items-start gap-6 overflow-hidden rounded-[18px] bg-white/[72%] p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
      {/* Header Funnel Item */}
      <div className="flex w-full flex-col items-start justify-between gap-[18px] sm:flex-row">
        <div className="flex items-stretch gap-2 rounded-2xl p-2 [background:_radial-gradient(100%_100%_at_100%_100%,_rgba(212,_255,_0,_0.04)_0%,_rgba(212,_255,_0,_0.00)_100%),_rgba(0,_0,_0,_0.02)]">
          <img
            src={funnel.imageUrl || '/images/default-thumbnail.png'}
            alt="Funnel Img"
            className="h-[88px] min-h-[88px] w-[88px] min-w-[88px] rounded-lg border border-white/[72%] bg-white/[32%]"
          />
        </div>

        <div className="flex flex-1 flex-col items-start gap-1.5 self-start sm:self-center">
          <span className="font-plus-jakarta-sans font-semibold text-[#1f2123] text-lg leading-tight">
            {funnel.name}
          </span>

          <div className="flex items-center gap-2">
            <div className="hidden items-center justify-center rounded-[122px] bg-[#000000]/[.02] px-1.5 py-1">
              <span className="font-inter font-normal text-[#989ea4] text-[10px] leading-tight">
                {t.steps.replace('{steps}', funnel.steps.toString())}
              </span>
            </div>

            <div className="flex items-center justify-center gap-1 rounded-[122px] border border-[#000000]/[.02] px-1.5 py-1">
              <div
                className={cn('h-1.5 w-1.5 rounded-full bg-[#989ea4]', {
                  'bg-[#78BB00]': funnel.active,
                })}
              />

              <span className="font-inter font-normal text-[#989ea4] text-[10px] leading-tight">
                {funnel.active ? t.active : t.inactive}
              </span>
            </div>
          </div>
        </div>

        {/* Header Funnel Actions */}
        <div className="self-start">
          <div className="flex h-full items-center gap-2">
            <Tooltip message={t.Actions.openLink} side="bottom">
              <a
                className="flex max-w-[200px] items-center gap-4 p-0 shadow-none sm:rounded-lg sm:border sm:border-white/[72%] sm:bg-[#FAFAFA] sm:p-1.5 sm:pl-4 sm:shadow-[0px_1px_1px_0px_rgba(0,_0,_0,_0.04),_0px_0px_0px_1px_rgba(0,_0,_0,_0.02)]"
                href={`https://${funnel.url}`}
                target="_blank"
                rel="noreferrer"
              >
                <span className="hidden truncate font-inter font-normal text-[#00aeff] text-[10px] leading-tight sm:block">
                  {`https://${funnel.url}`}
                </span>

                <div className="rounded-full bg-[#000000]/[.04] p-1.5">
                  <IconsAtoms.SendShare className="h-4 w-4 text-[#1f2123]" width={16} height={16} />
                </div>
              </a>
            </Tooltip>

            <button
              onClick={() => {
                void handleTooltipCopy(funnel.url || '', TOOLTIP_COPY_LINK_INDEX)
              }}
              type="button"
              className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5"
            >
              <Tooltip
                message={t.Actions.copyLink}
                side="bottom"
                open={openTooltip[TOOLTIP_COPY_LINK_INDEX]}
              >
                <IconsAtoms.Copy2
                  className="h-4 w-4 text-[#1f2123]"
                  width={16}
                  height={16}
                  data-cy={`funnel-duplicate-${funnel.id}`}
                />
              </Tooltip>
            </button>
            <a href={urlEdit} className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
              <Tooltip message={t.Actions.edit} side="bottom">
                <IconsAtoms.Edit2
                  className="h-4 w-4 text-[#1f2123]"
                  width={16}
                  height={16}
                  data-cy={`funnel-edit-${funnel.id}`}
                />
              </Tooltip>
            </a>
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
                  {menu.map((item) => {
                    const Component = item.href ? 'a' : 'button'

                    const options = {
                      href: item.href || null,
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
                            <item.icon
                              className={cn('h-4 w-4 stroke-[#697077]', {
                                'stroke-[#C5004C]': item.danger,
                              })}
                            />
                          </div>
                          <span
                            className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                              'text-[#C5004C]': item.danger,
                            })}
                          >
                            {item.label}
                          </span>
                          <span
                            className={cn(
                              'invisible font-inter font-medium text-[#84cc16] text-[10px]',
                              {
                                visible: item.extraShow,
                              },
                            )}
                          >
                            {item.extra}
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

      {/* Body Funnel Item */}
      <div className="flex w-full flex-col gap-2 sm:rounded-[14px] sm:p-4 sm:shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] sm:[background:_linear-gradient(0deg,_rgba(255,_255,_255,_0.16)_0%,_rgba(255,_255,_255,_0.16)_100%),_#F4F5F5]">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="flex flex-col items-start gap-2 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
              {funnel.pageCount}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              Número de páginas
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
              {funnel.uniquePageViewCount}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              Visitantes únicos
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
              {funnel.pageViewCount}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              Visualizações da página
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
