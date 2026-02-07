import { Button, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useLocale from '@/hook/use-locale'
import useRouterHook from '@/hook/use-router'
import DomainSchema from '@/schemas/domain'
import {
  useDomainCreateMutation,
  useGetEntriDataMutation,
} from '@/services/domains/use-domain-mutation'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

interface EntriCloseEventDetail {
  success: boolean
  domain: string
}

interface EntriCloseEvent extends Event {
  detail: EntriCloseEventDetail
}

export const Route = createFileRoute('/_auth/$org/creator/domains/buy/')({
  component: BuyDomain,
})
function BuyDomain() {
  const { t: translations } = useTranslation()
  const t = translations('BuyDomain', { returnObjects: true })

  const [domainName, setDomainName] = useState('')
  const [projectId, setProjectId] = useState('')

  const { orgSlug } = useRouterHook()

  const { locale } = useLocale()
  const navigate = useNavigate()

  const { data: projects } = useProjectsQuery()

  const { mutateAsync: createDomain, isPending } = useDomainCreateMutation()

  const { mutateAsync: getEntriData, isPending: isPendingGetEntriData } = useGetEntriDataMutation()

  const {
    handleSubmit,
    register,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(DomainSchema.create),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (payload) => {
    setDomainName(payload.domain)
    setProjectId(payload.projectId)

    await getEntriData(
      { ...payload, subdomain: 'www' },
      {
        onSuccess(response) {
          window.entri.purchaseDomain({
            ...response.data,
            sellVersion: 'v3',
            prefilledDomain: `${payload.subdomain}.${payload.domain}`,
            locale: locale.slice(0, 2),
          })
        },
      },
    )
  })

  useEffect(() => {
    function handleOnEntriClose(event: EntriCloseEvent) {
      if (event.detail.success) {
        void createDomain({
          name: event.detail.domain,
          projectId,
        })
        appToast.success({
          title: t.Body.Toast.title,
          description: t.Body.Toast.description,
        })
        void navigate({
          to: `/${orgSlug}/creator/domains`,
        })
        return
      }
    }

    if (window && domainName) {
      window.addEventListener('onEntriClose', handleOnEntriClose as EventListener, false)
    }

    return () => {
      if (window) {
        window.removeEventListener('onEntriClose', handleOnEntriClose as EventListener, false)
      }
    }
  }, [domainName])

  useEffect(() => {
    setValue('subdomain', 'www')
  }, [])

  const breadcrumb = [
    {
      icon: <Icons.FolderV2 />,
      label: 'Profile',
      link: `/${orgSlug}/settings/profile`,
    },
    {
      icon: <Icons.FolderV2 />,
      label: 'Domínios',
      link: `/${orgSlug}/creator/domains`,
    },
    {
      icon: <Icons.FolderV2 />,
      label: 'Domínio externo',
      link: `/${orgSlug}/creator/domains/buy`,
    },
  ]

  return (
    <LayoutContainer title="Domínio externo" breadcrumb={breadcrumb}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void onSubmit(e)
        }}
        className="flex flex-col gap-8"
      >
        <SectionBox.Assembled
          title={t.title}
          subtitle={t.Body.subtitle}
          headingClassName="max-w-[700px]"
        >
          {projects && projects.length > 0 && (
            <div className="w-full">
              <Label>{t.Body.projectLabel}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  setValue('project', selectedItem?.id)
                }}
                items={projects.map((project) => ({
                  ...project,
                  value: project.name,
                }))}
              >
                <div className="menu-scroll relative w-full">
                  <Select.Button
                    placeholder={t.Body.projectPlaceholder}
                    hasError={'project' in errors}
                    className={cn(
                      'mt-4 flex h-[48px] items-center gap-4 rounded-xl p-6 text-sm shadow-box-shadow hover:border-gray-300',
                    )}
                  >
                    {({ isOpen, selectedItem, placeholder }) => {
                      return (
                        <>
                          <p className="font-medium text-sm">
                            {selectedItem ? selectedItem?.value : placeholder}
                          </p>
                          {
                            <Icons.ArrowDown
                              width={16}
                              height={16}
                              className={cn(
                                'stroke-[#565C61]',
                                !isOpen
                                  ? 'rotate-0 transition-transform'
                                  : 'rotate-180 transition-transform',
                              )}
                            />
                          }
                        </>
                      )
                    }}
                  </Select.Button>
                  <Select.List className="mt-2 max-h-[250px] rounded-3xl border bg-white p-0">
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => (
                        <li
                          className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                          key={item.value}
                          data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                          {...getItemProps({
                            item: { id: item.value, value: item.value },
                            index,
                          })}
                        >
                          <div className="w-full text-start">
                            <p className="font-semibold text-heading text-sm">{item.value}</p>
                          </div>
                        </li>
                      ))
                    }
                  </Select.List>
                </div>
              </Select.Root>
              {projects?.length === 0 && (
                <span className="flex gap-1 pt-1">
                  <Icons.ExclamationCircle
                    width={16}
                    height={16}
                    className="stroke-[#7A8696] transition-colors"
                  />
                  <p className="font-semibold">{t.Body.info}</p>
                </span>
              )}
            </div>
          )}
        </SectionBox.Assembled>
        <SectionBox.Assembled
          title={t.Body.data}
          subtitle={t.Body.dataInfo}
          headingClassName="max-w-[700px]"
        >
          <div className="flex w-full max-w-[434px] flex-wrap justify-between">
            <div className="w-full max-w-[352px]">
              <Label htmlFor="domain" required>
                {t.Body.domainLabel}
              </Label>
              <Input.Field
                className="mt-2"
                id="name"
                {...register('domain')}
                error={'domain' in errors}
              />
            </div>
          </div>
        </SectionBox.Assembled>
        <div className="flex w-full justify-end">
          <Button
            type="submit"
            disabled={isPending || isPendingGetEntriData}
            isLoading={isPending || isPendingGetEntriData}
            className="!px-4 flex min-w-[266px] justify-center text-sm"
          >
            {t.buy}
          </Button>
        </div>
      </form>
    </LayoutContainer>
  )
}
