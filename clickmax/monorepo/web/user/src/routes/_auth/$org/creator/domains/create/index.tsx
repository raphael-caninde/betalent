import { Button, Input, Label, SectionBox } from '@clickmax/ui'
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
  useResellerClubSubdomainMutation,
} from '@/services/domains/use-domain-mutation'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

interface OnEntriCloseDetail {
  success: boolean
  domain: string
}
interface DnsRecord {
  type: string
  host: string
  value: string
  ttl: number
  ssl: boolean
  applicationUrl: string
}

interface EntriDataProps {
  data: {
    token: string
    applicationId: string
    dnsRecords: DnsRecord[]
    userId: string
  }
}

export const Route = createFileRoute('/_auth/$org/creator/domains/create/')({
  component: CreateDomains,
})

function CreateDomains() {
  const { t: translations } = useTranslation()
  const t = translations('CreateDomain.Body', { returnObjects: true })
  const t3 = translations('CreateDomain', { returnObjects: true })

  const navigate = useNavigate()

  const { orgSlug } = useRouterHook()

  const [domainName, setDomainName] = useState('')

  const { locale } = useLocale()

  const { mutateAsync: createDomain, isPending } = useDomainCreateMutation()
  const { mutateAsync: resellerClubSubdomain, isPending: isPendingResellerClubSubdomain } =
    useResellerClubSubdomainMutation()
  const { mutateAsync: getEntriData, isPending: isPendingGetEntriData } = useGetEntriDataMutation()

  const { handleSubmit, register, setValue } = useForm({
    resolver: zodResolver(DomainSchema.createDomain),
    mode: 'all',
    defaultValues: {
      subdomain: 'www',
      domain: '',
    },
  })

  const onSubmit = handleSubmit(async (payload) => {
    const finalDomain = `${payload.subdomain}.${payload.domain}`

    setDomainName(finalDomain)
    await resellerClubSubdomain(
      {
        name: finalDomain,
      },
      {
        onSuccess() {
          void getEntriData(
            {
              subdomain: finalDomain,
            },
            {
              onSuccess(data: EntriDataProps) {
                window.entri.showEntri({
                  ...data.data,
                  locale: locale.slice(0, 2),
                  prefilledDomain: finalDomain,
                  ...(payload.subdomain ? { defaultSubdomain: payload.subdomain } : {}),
                })
              },
            },
          )
        },
      },
    )
  })

  async function handleOnEntriClose(event: CustomEvent<OnEntriCloseDetail>) {
    if (event.detail.success) {
      await createDomain({
        name: event.detail.domain,
      })
      appToast.success({
        title: t.Toast.title,
        description: t.Toast.description,
      })

      queryClient.invalidateQueries({ queryKey: ['list-domains'] })

      void navigate({
        to: `/${orgSlug}/creator/domains`,
      })
      return
    }
  }

  useEffect(() => {
    const listener = (event: Event) => {
      const customEvent = event as CustomEvent<OnEntriCloseDetail>
      void handleOnEntriClose(customEvent)
    }

    if (window && domainName) {
      window.addEventListener('onEntriClose', listener, false)
    }

    return () => {
      if (window) {
        window.removeEventListener('onEntriClose', listener, false)
      }
    }
  }, [domainName])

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
      label: t.title,
      link: `/${orgSlug}/creator/domains/create`,
    },
  ]

  const [editDomain, setEditDomain] = useState(false)

  return (
    <LayoutContainer title={t.title} breadcrumb={breadcrumb}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void onSubmit(e)
        }}
        className="flex w-full flex-col gap-8 p-10"
      >
        <SectionBox.Assembled title={t.title} subtitle={t.subtitle} rootClassName="max-h-fit">
          <div className="flex w-full flex-wrap justify-between gap-4">
            <div className="w-full">
              <div className="flex items-center gap-1">
                <Label htmlFor="domain" className="mb-0">
                  {t.subdomainLabel}
                </Label>
              </div>

              <div className="flex w-full flex-col items-start gap-3">
                <div className="mt-4 flex items-center gap-2">
                  <Input.Field
                    id="subdomain"
                    placeholder="www"
                    className={cn(
                      'pointer-events-none max-w-[100px] bg-[#F4F5F5]',
                      editDomain && 'pointer-events-auto bg-white',
                    )}
                    maxLength={undefined}
                    {...register('subdomain', {
                      onChange: (e) => {
                        const value = e.target.value
                        setValue('subdomain', value)
                      },
                    })}
                  />

                  <span>.</span>

                  <Input.Field
                    id="path"
                    placeholder="dominio.com"
                    maxLength={undefined}
                    {...register('domain', {
                      onChange: (e) => {
                        const value = e.target.value
                          ?.replace(/^www\./, '')
                          ?.normalize('NFD')
                          ?.replace(/\p{M}/gu, '')
                          ?.replaceAll(' ', '-')
                          ?.toLowerCase()

                        setValue('domain', value)
                      },
                    })}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditDomain((prev) => !prev)
                    if (editDomain) {
                      setValue('subdomain', 'www')
                    }
                  }}
                  className={cn('font-medium text-[#057BC7] text-xs underline', editDomain)}
                >
                  {editDomain ? `${t3.backSubDomain}` : `${t3.modify}`}
                </button>
              </div>
            </div>
          </div>
        </SectionBox.Assembled>
        <div className="flex w-full justify-end">
          <Button
            type="submit"
            disabled={isPending || isPendingResellerClubSubdomain || isPendingGetEntriData}
            isLoading={isPending || isPendingResellerClubSubdomain || isPendingGetEntriData}
            className="!px-4 flex min-w-[266px] justify-center text-sm"
          >
            {t3.save}
          </Button>
        </div>
      </form>
    </LayoutContainer>
  )
}
