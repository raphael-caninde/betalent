import Link from 'next/link'
import Card from '../Card'
import { useTranslations } from 'next-intl'
import { Input, Button, Label } from '@clickmax/ui'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { FormKeys, Modals } from '@/constants'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { OnboardingSchema } from '@/schemas'
import { Icons, Tooltip } from '@/components/atoms'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { onboardingActions } from '@/store/ducks/onboarding'
import { projectActions } from '@/store/ducks/project'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function WebhookCard ({ step, status }) {
  const onboardingCardTranslations = useTranslations('Onboarding.Cards')

  const [platform, setPlatform] = useState('Plataforma')

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    onboarding: {
      show: { data },
      edit,
      animate,
    },
    project: {
      show: { data: projectData }
    }
  } = useSnapshot(globalStore)

  const checkPlatforms = ['ticto', 'eduzz', 'hotmart', 'perfectpay', 'pagar.me', 'monetizze', 'kiwify']

  function findPlatform (checkoutLink) {
    const platform = checkPlatforms.find(platform => checkoutLink.toLowerCase().includes(platform))
    return platform ? platform.charAt(0).toUpperCase() + platform.slice(1) : 'Plataforma'
  }

  useEffect(() => {
    if (data?.project?.setup?.checkoutLink) {
      setPlatform(findPlatform(data.project.setup.checkoutLink))
    }
  }, [data])

  const title = status === 'open'
    ? `${onboardingCardTranslations('Webhook.openTitle')}${platform}${onboardingCardTranslations('Webhook.openTitle2')}`
    : `${onboardingCardTranslations('Webhook.title')}${platform}${onboardingCardTranslations('Webhook.title2')}`

  const {
    handleSubmit,
    register,
  } = useForm({
    resolver: zodResolver(OnboardingSchema.webhook),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const newData = {
      name: projectSlug,
      active: true,
      platform: platform.toLowerCase(),
      ...data,
    }

    const { isSuccess, error } = await globalActions.webhook.create({
      ...newData,
      type: 'in',
      apiTokens: {
        clientId: data.clientId,
        clientSecret: data.clientSecret,
        token: data.apiTokens,
      },
    })

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({ id: Modals.PLAN_EXCEEDED, info: { type: 'Webhooks', ...error } })
      return
    }

    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })

      return
    }

    if (isSuccess) {
      const newData = {
        ...projectData,
        setup: {
          ...projectData.setup,
          confirmedWebhook: false
        }
      }

      const { error: projectError } = await globalActions.project.edit(projectSlug, newData)

      if (projectError) {
        globalActions.toast.open({
          type: 'error',
          description: getMessage(error?.code, error?.field),
        })
        return
      }

      onboardingActions.show(projectSlug)
      projectActions.show({ projectSlug })
    }
  })

  const onSubmitWebhookConfirm = async () => {
    const newData = {
      ...projectData,
      setup: {
        ...projectData.setup,
        confirmedWebhook: true
      }
    }

    const { isSuccess, error } = await globalActions.project.edit(projectSlug, newData)

    if (error) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })

      return
    }

    if (isSuccess) {
      onboardingActions.show(projectSlug)
      projectActions.show({ projectSlug })
      onboardingActions.setAnimation('webhook')
    }
  }

  return (
    <Card title={title} status={status} step={step} animate={animate.webhook}>
      {status === 'open'
        ? (
          <>
            <Link className='text-sm leading-[120%] text-primary-600' href='/profile'>
              {onboardingCardTranslations('Webhook.link')}
            </Link>
            {data?.webhook
              ? (
                <div className='mt-[46px]'>
                  <div className='bg-white h-px w-full max-w-[960px] mb-11' />
                  <div className='text-gray-900 text-sm font-semibold leading-[120%] mb-12'>{onboardingCardTranslations('Webhook.instruction')}{platform}.</div>
                  <div className='flex text-sm justify-between gap-6 bg-white rounded-full leading-[120%] items-center w-[563px] truncate text-primary-600 p-6 mb-6'>
                    <p id="linkUrl" className='max-w-[444px] truncate text-ellipsis break-all'>
                      {data.webhook.url}
                    </p>
                    <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                      <Icons.Copy
                        width={24}
                        height={24}
                        className="stroke-primary-600 cursor-pointer"
                        onClick={() => handleTooltipCopy(data.webhook.url)}
                      />
                    </Tooltip>
                  </div>
                  <div className='bg-white h-px w-full max-w-[960px] mb-11' />
                  <div className='text-gray-900 text-sm font-semibold leading-[120%] mb-5'>{onboardingCardTranslations('Webhook.question')}</div>
                  <Button onClick={onSubmitWebhookConfirm} size='large' className='min-w-[198px]'>{onboardingCardTranslations('Webhook.button2')}</Button>
                </div>
                )
              : (
                <form id={FormKeys.EDIT_ONBOARDING_WEBHOOK} onSubmit={onSubmit}>
                  <div className='flex flex-col gap-6 mt-[46px]'>
                    {platform === 'Hotmart'
                      ? (
                        <div className='flex flex-row flex-wrap gap-x-20 gap-y-6 mb-6'>
                          <div className='w-full max-w-[320px]'>
                            <Label className='text-sm'>Token</Label>
                            <Input.Field
                              id='token'
                              className='max-w-[320px] mt-2'
                              placeholder={onboardingCardTranslations('Webhook.placeholder')}
                              {...register('token', {
                                onChange: () => onboardingActions.setEdited()
                              })}
                              />
                          </div>
                          <div className='w-full max-w-[320px]'>
                            <Label htmlFor='apiTokens' className='text-sm'>Token API</Label>
                            <Input.Field
                              id='apiTokens'
                              className='max-w-[320px] mt-2'
                              placeholder={onboardingCardTranslations('Webhook.placeholder')}
                              {...register('apiTokens', {
                                onChange: () => onboardingActions.setEdited()
                              })}
                              />
                          </div>
                          <div className='w-full max-w-[320px]'>
                            <Label htmlFor='clientId' className='text-sm'>Client ID</Label>
                            <Input.Field
                              id='clientId'
                              className='max-w-[320px] mt-2'
                              placeholder={onboardingCardTranslations('Webhook.placeholder')}
                              {...register('clientId', {
                                onChange: () => onboardingActions.setEdited()
                              })}
                              />
                          </div>
                          <div className='w-full max-w-[320px]'>
                            <Label htmlFor='clientSecret' className='text-sm'>Client secret</Label>
                            <Input.Field
                              id='clientSecret'
                              className='max-w-[320px] mt-2'
                              placeholder={onboardingCardTranslations('Webhook.placeholder')}
                              {...register('clientSecret', {
                                onChange: () => onboardingActions.setEdited()
                              })}
                              />
                          </div>
                        </div>
                        )
                      : (
                      <Input.Field
                        id='token'
                        className='max-w-[520px]'
                        placeholder={onboardingCardTranslations('Webhook.placeholder')}
                        {...register('token', {
                          onChange: () => onboardingActions.setEdited()
                        })}
                      />
                        )}
                    <Button type='submit' form={FormKeys.EDIT_ONBOARDING_WEBHOOK} size='large' className='min-w-[198px]' disabled={!edit}>{onboardingCardTranslations('Webhook.button')}</Button>
                  </div>
                </form>
                )}
          </>
          )
        : (
          <div className='flex gap-3 items-center'>
            <Link className='text-sm font-semibold leading-[120%] text-primary-600' href='/dashboard'>
              {onboardingCardTranslations('Webhook.link2')}
            </Link>
            <div className='w-px h-[12px] bg-primary-600'/>
            <Link className='text-sm font-semibold leading-[120%] text-primary-600' href='/integrations'>
              {onboardingCardTranslations('Webhook.link3')}
            </Link>
          </div>
          )}
    </Card>
  )
}
