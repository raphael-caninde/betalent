import type { SafeEmailSenderSignaturesSchema } from '@clickmax/hermes-sdk'
import { Button, Dropdown } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useDeleteSenderSignatureMutation } from '@/services/hermes/use-hermes-mutation'
import { useListDomainsQuery } from '@/services/hermes/use-hermes-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import NotFound from './not-found'
import Table from './table'
import { LoadingTable } from './table/loading'

export default function Settings() {
  const navigate = useNavigate()
  const { t: translations } = useTranslation()
  const t = translations('SettingsEmail', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const { data, isLoading } = useListDomainsQuery({
    page: 1,
    perPage: 10,
    confirmed: true,
  })
  const { mutateAsync, isSuccess } = useDeleteSenderSignatureMutation()
  const rows = data?.data.map((domain) => {
    return [
      {
        item: <p className="text-center">{domain.emailAddress}</p>,
      },
      {
        item: <p className="text-center">{domain.name}</p>,
      },
      {
        item: <p className="text-center">{domain.confirmed ? 'Ativo' : 'Inativo'}</p>,
      },
      {
        item: (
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
                {menu(domain).map((item) => {
                  const Component = 'button'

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
                      <Component>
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
                      </Component>
                    </Dropdown.Item>
                  )
                })}
                <Dropdown.Arrow className="fill-white" />
              </Dropdown.Content>
            </Dropdown.Portal>
          </Dropdown.Root>
        ),
        className: 'max-w-[60px] min-w-[60px]',
      },
    ]
  })

  function menu(domain: SafeEmailSenderSignaturesSchema) {
    return [
      {
        id: 'menu-delete',
        action: async () => {
          await mutateAsync(domain.id)
        },
        label: t.Body.delete,
        icon: IconsAtoms.Delete,
        danger: true,
        close: true,
      },
    ]
  }

  if (isSuccess) {
    appToast.success({
      title: t.Body.ToastSuccess.title,
      description: t.Body.ToastSuccess.description,
    })
  }

  const isEmpty = data?.data.length === 0

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-12 flex w-full justify-between gap-6 rounded-2xl">
        <div className="flex min-h-[264px] w-full justify-between rounded-2xl bg-white shadow-lg">
          <div className="flex flex-col justify-between px-6 py-8">
            <div className="flex w-full flex-col gap-8">
              <p className="font-semibold text-[22px] text-black-base">
                {t.Body.DomainsCard.title}
              </p>
              <p className="font-semibold text-base text-gray-800">
                {t.Body.DomainsCard.description}
              </p>
            </div>
            <Button
              size="large"
              className="flex gap-3"
              onClick={() => navigate({ to: `/${orgSlug}/creator/domains` })}
            >
              {t.Body.DomainsCard.button}
            </Button>
          </div>
        </div>

        <div className="flex min-h-[264px] w-full justify-between rounded-2xl bg-white shadow-lg">
          <div className="flex flex-col justify-between px-6 py-8">
            <div className="flex w-full flex-col gap-8">
              <p className="font-semibold text-[22px] text-black-base">
                {t.Body.EmailMessage.title}
              </p>
              <p className="font-semibold text-base text-gray-800">
                {t.Body.EmailMessage.description}
              </p>
            </div>
            <Button
              size="large"
              className="flex gap-3"
              onClick={() => navigate({ to: `/${orgSlug}/creator/messages/create/email/editor` })}
            >
              {t.Body.EmailMessage.button}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex w-full justify-center rounded-2xl p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        {isLoading && <LoadingTable />}
        {isEmpty && <NotFound />}
        {!isLoading && !isEmpty && <Table rows={rows} />}
        {/* {listAll && listAll.data?.length > 0 && (
          <PaginationStates
            page={pageFilters.page}
            perPage={pageFilters.perPage}
            onChangePage={(pages) => pageFiltersActions.setPagination(pages)}
            onChangePerPage={(perPages) =>
              pageFiltersActions.setPerPage(perPages)
            }
            limitPages={listAll.meta.countPages}
          />
        )} */}
      </div>
    </div>
  )
}
