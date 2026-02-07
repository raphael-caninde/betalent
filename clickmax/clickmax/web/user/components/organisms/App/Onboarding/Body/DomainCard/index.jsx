import Link from 'next/link'
import Card from '../Card'
import { useTranslations } from 'next-intl'
import { Input, Button, ErrorField, Badge } from '@clickmax/ui'
import { useEffect } from 'react'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { onboardingActions } from '@/store/ducks/onboarding'
import { projectActions } from '@/store/ducks/project'
import { useParams } from 'next/navigation'
import { useCopyToClipboard, useErrors, useLocale } from '@/hooks'
import { FormKeys, Modals } from '@/constants'
import { Icons, Tooltip } from '@/components/atoms'
import Script from 'next/script'
import { zodResolver } from '@hookform/resolvers/zod'
import { DomainSchema } from '@/schemas'
import { useForm } from 'react-hook-form'

export default function DomainCard ({ step, status }) {
  const onboardingCardTranslations = useTranslations('Onboarding.Cards')
  const errorMessages = useTranslations('Error')
  const t = useTranslations('CreateDomain.Body')
  const t2 = useTranslations('SchemaErrors')

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { projectSlug } = useParams()

  const { getMessage } = useErrors(errorMessages)

  const { locale } = useLocale()

  const {
    onboarding: {
      show: { data },
      animate,
    },
    project: {
      show: { data: projectData },
    },
    domain: { create },
  } = useSnapshot(globalStore)

  const title = {
    [onboardingCardTranslations('Domain.titleConnecting')]:
      !data?.cards?.domain &&
      data?.domain?.origin === 'external' &&
      data?.domain?.status === 'connecting',
    [onboardingCardTranslations('Domain.openTitle')]:
      status === 'open' && !data?.cards?.domain,
    [onboardingCardTranslations('Domain.title')]:
      status === 'concluded' && data?.domain?.id === data?.funnel?.domainId,
  }

  const onSubmitDefaultDomain = async (useClickmaxDomain = true) => {
    const newData = {
      ...projectData,
      setup: {
        ...projectData.setup,
        useClickmaxDomain,
      },
    }

    const { isSuccess, error } = await globalActions.project.edit(
      projectSlug,
      newData
    )

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Domains', ...error },
      })
      return
    }

    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
      return
    }

    onboardingActions.show(projectSlug)
    projectActions.show({ projectSlug })
    onboardingActions.setAnimation('domain')
  }

  const onSubmitExternalDomain = async () => {
    const { isSuccess, error } = await globalActions.funnel.edit({
      projectSlug,
      ...data.funnel,
      domainId: data?.domain?.id,
      funnelPath: data?.funnel?.path,
      publishTemplate: false,
    })

    if (isSuccess) {
      onboardingActions.show(projectSlug)
      projectActions.show({ projectSlug })
      onboardingActions.setAnimation('domain')
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DomainSchema.createDomain),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const resellerResponse = await globalActions.domain.resellerClubSubdomain({
      name: data.domain,
    })

    if (resellerResponse.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Domains', ...resellerResponse },
      })
      return
    }

    if (resellerResponse.status === 200) {
      const response = await globalActions.domain.getEntriData({
        subdomain: data.domain,
      })

      window.entri.showEntri({
        ...response,
        prefilledDomain: data.domain,
        locale,
      })
    } else if (resellerResponse.status === 201) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      onboardingActions.show(projectSlug)
      projectActions.show({ projectSlug })
    } else {
      globalActions.toast.open({ type: 'error' })
    }
  })

  useEffect(() => {
    async function handleOnEntriClose (event) {
      if (event.detail.success) {
        const { isSuccess } = await globalActions.domain.create({
          name: event.detail.domain,
          projectSlug,
        })

        if (isSuccess) {
          globalActions.toast.open({
            title: t('Toast.title'),
            description: t('Toast.description'),
            type: 'success',
          })
          onboardingActions.show(projectSlug)
          projectActions.show({ projectSlug })
          return
        }
      }
      globalActions.toast.open({ type: 'error' })
    }

    if (window && create.payload) {
      window.addEventListener('onEntriClose', handleOnEntriClose, false)
    }

    return () => {
      if (window) {
        window.removeEventListener('onEntriClose', handleOnEntriClose, false)
      }
    }
  }, [create.payload])

  useEffect(() => {
    if (
      data?.cards?.domain &&
      !data?.project?.setup?.useClickmaxDomain &&
      projectSlug
    ) {
      if (data?.domain?.origin === 'clickmax') {
        onSubmitDefaultDomain()
        globalActions.toast.open({
          type: 'error',
          description: onboardingCardTranslations('Domain.errorExternalDomain'),
        })
      } else if (
        data?.domain?.origin === 'external' &&
        data?.domain?.status === 'connected' &&
        data?.domain?.id !== data?.funnel?.domainId
      ) {
        onSubmitExternalDomain()
      }
    }
  }, [data, projectSlug])

  return (
    <Card
      title={Object.entries(title).find(([key, value]) => value)?.[0]}
      status={!data?.cards?.domain && data?.domain ? 'concluded' : status}
      step={step}
      animate={animate.domain}
    >
      <Script type="text/javascript" src="https://cdn.goentri.com/entri.js" />
      {status === 'concluded' && data?.domain?.id === data?.funnel?.domainId
        ? (
        <>
          <div className="flex text-sm truncate px-6 py-3 gap-6 rounded-full justify-between items-center leading-[120%] w-[563px] bg-[#F8F9FA] text-primary-600">
            <p
              id="linkUrl"
              className="max-w-[444px] truncate text-ellipsis break-all"
            >
              https://{data?.funnel?.url}
            </p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
              <Icons.Copy
                width={24}
                height={24}
                className="stroke-primary-600 cursor-pointer"
                onClick={() =>
                  handleTooltipCopy(`https://${data?.funnel?.url}`)
                }
              />
            </Tooltip>
          </div>
        </>
          )
        : (
        <>
          <Link
            className="text-sm leading-[120%] text-primary-600"
            href="/profile"
          >
            {onboardingCardTranslations('Domain.link')}
          </Link>
          {(() => {
            if (
              !data?.cards?.domain &&
              data?.domain?.origin === 'external' &&
              data?.domain?.status === 'connecting'
            ) {
              return (
                <div className="flex gap-[46px] mt-[46px]">
                  <div className="flex text-sm truncate px-6 py-3 gap-6 rounded-full justify-between items-center leading-[120%] w-[563px] bg-[#F8F9FA] text-primary-600">
                    <p
                      id="linkUrl"
                      className="max-w-[444px] truncate text-ellipsis break-all text-gray-600"
                    >
                      https://{data.domain.name}
                    </p>
                  </div>
                  <div className="flex flex-col gap-4">
                    <p className="text-sm text-black-base leading-[120%]">
                      Status
                    </p>
                    <Badge colorScheme="red">
                      {onboardingCardTranslations('Domain.connecting')}
                    </Badge>
                  </div>
                </div>
              )
            } else {
              return (
                <div className="flex gap-6 mt-[46px] relative">
                  <form
                    id={FormKeys.CREATE_DOMAIN_ONBOARDING}
                    onSubmit={onSubmit}
                    className="w-full flex"
                  >
                    <Input.Field
                      className="max-w-[520px]"
                      placeholder={`https://${data?.funnel?.domainName}`}
                      {...register('domain', {
                        onChange: () => {
                          globalActions.domain.setCreating()
                        },
                      })}
                    />
                    {errors?.domain && (
                      <ErrorField className="mt-[36px]">
                        {t2(errors?.domain?.message)}
                      </ErrorField>
                    )}
                  </form>
                  <Button
                    onClick={() => onSubmitDefaultDomain()}
                    size="large"
                    className="min-w-[245px]"
                  >
                    {onboardingCardTranslations('Domain.button')}
                  </Button>
                  <Button
                    type="submit"
                    id="path"
                    disabled={create.isLoading || !create.creating}
                    size="large"
                    form={FormKeys.CREATE_DOMAIN_ONBOARDING}
                    className="min-w-[245px] bg-white !text-primary-700"
                  >
                    {onboardingCardTranslations('Domain.button2')}
                  </Button>
                </div>
              )
            }
          })()}
        </>
          )}
    </Card>
  )
}
