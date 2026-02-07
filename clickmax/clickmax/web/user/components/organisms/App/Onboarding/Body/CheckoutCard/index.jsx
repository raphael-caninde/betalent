import Link from 'next/link'
import Card from '../Card'
import { useTranslations } from 'next-intl'
import { Input, Button } from '@clickmax/ui'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { Icons, Tooltip } from '@/components/atoms'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormKeys, Modals } from '@/constants'
import { useForm } from 'react-hook-form'
import { OnboardingSchema } from '@/schemas'
import { onboardingActions } from '@/store/ducks/onboarding'
import { useParams } from 'next/navigation'
import { projectActions } from '@/store/ducks/project'
import { modalActions } from '@/store/ducks/modal'
import CheckoutModal from '../CheckoutModal'

export default function CheckoutCard ({ step, status }) {
  const onboardingCardTranslations = useTranslations('Onboarding.Cards')

  const title = status === 'open' ? onboardingCardTranslations('Checkout.openTitle') : onboardingCardTranslations('Checkout.title')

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

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(OnboardingSchema.checkout),
    mode: 'all',
  })

  const checkErrors = () => {
    if (errors?.checkoutLink?.message) {
      globalActions.toast.open({
        type: 'error',
        description: errors.checkoutLink.message,
      })
    }
  }

  const onSubmit = handleSubmit(async (data) => {
    const newData = {
      ...projectData,
      setup: {
        ...projectData.setup,
        checkoutLink: data.checkoutLink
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
      onboardingActions.setAnimation('checkout')
    }
  })

  return (
    <Card title={title} status={status} step={step} animate={animate.checkout}>
      {status === 'open'
        ? (
          <form id={FormKeys.EDIT_ONBOARDING_CHECKOUT} onSubmit={onSubmit}>
            <Link className='text-sm leading-[120%] text-primary-600' href='/profile'>
              {onboardingCardTranslations('Checkout.link')}
            </Link>
            <div className='flex gap-6 mt-[46px]'>
              <Input.Field className='max-w-[520px]'
                id='checkoutLink'
                placeholder={onboardingCardTranslations('Checkout.placeholder')}
                {...register('checkoutLink', {
                  onChange: () => onboardingActions.setEdited()
                })}
              />
              <Button type='submit' form={FormKeys.EDIT_ONBOARDING_CHECKOUT} onClick={() => checkErrors()} size='large' className='min-w-[198px]' disabled={!edit}>
                {onboardingCardTranslations('Checkout.button')}
              </Button>
            </div>
          </form>
          )
        : (
          <div className='flex gap-6'>
            <div className='flex text-sm truncate px-6 py-3 gap-6 rounded-full justify-between items-center leading-[120%] w-[563px] bg-[#F8F9FA] text-primary-600'>
              <p id="linkUrl" className='max-w-[444px] truncate text-ellipsis break-all'>
                https://{data?.funnel?.url}
              </p>
              <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                <Icons.Copy
                  width={24}
                  height={24}
                  className="stroke-primary-600 cursor-pointer"
                  onClick={() => handleTooltipCopy(`https://${data?.funnel?.url}`)}
                />
              </Tooltip>
            </div>
            <div className='flex gap-3 items-center'>
              <Link href={`/projects/${projectSlug}/funnels`}
                className='text-sm font-semibold leading-[120%] text-primary-600'
              >
                {onboardingCardTranslations('Checkout.link2')}
              </Link>
              <div className='w-px h-[12px] bg-primary-600' />
              <button
                className='text-sm font-semibold leading-[120%] text-primary-600'
                onClick={() => modalActions.open({ id: Modals.UPDATE_CHECKOUT })}
              >
                {onboardingCardTranslations('Checkout.link3')}
              </button>
            </div>
          </div>
          )}
      <CheckoutModal />
    </Card>
  )
}
