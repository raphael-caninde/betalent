'use client'

import { FormKeys, Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Icons, Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { Modal, Button, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useParams } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { OnboardingSchema } from '@/schemas'
import { onboardingActions } from '@/store/ducks/onboarding'
import { projectActions } from '@/store/ducks/project'

export default function CheckoutModal () {
  const onboardingCardTranslations = useTranslations('Onboarding.Cards')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { project, modal } = useSnapshot(globalStore)

  const { projectSlug } = useParams()
  const handleClose = () => globalActions.modal.close()

  const {
    onboarding: {
      edit,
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
        checkoutLink: data.checkoutLink,
        confirmedWebhook: false
      }
    }

    const { error } = await globalActions.project.edit(projectSlug, newData)

    if (error) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })

      return
    }

    globalActions.toast.open({
      title: onboardingCardTranslations('Checkout.toastTitle'),
      description: onboardingCardTranslations('Checkout.toastDescription'),
      type: 'success'
    })
    handleClose()
    onboardingActions.show(projectSlug)
    projectActions.show({ projectSlug })
  })

  return (
    <Modal.Root open={modal.id === Modals.UPDATE_CHECKOUT} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
            <div>
              <Icons.Shopping />
            </div>
            <Modal.Title className='px-5'>{onboardingCardTranslations('Checkout.modalTitle')}</Modal.Title>
            <Modal.Description className='px-5'>{onboardingCardTranslations('Checkout.modalSubtitle')}</Modal.Description>
            <form id={FormKeys.UPDATE_ONBOARDING_CHECKOUT} onSubmit={onSubmit} >
              <div className="w-full mt-8 relative">
                <Modal.Description asChild>
                  <Label htmlFor="checkoutLink">
                    {onboardingCardTranslations('Checkout.modalInstruction')}
                  </Label>
                </Modal.Description>
                <Input.Field
                  id='checkoutLink'
                  className="mt-4"
                  placeholder={onboardingCardTranslations('Checkout.modalPlaceholder')}
                  {...register('checkoutLink', {
                    onChange: () => onboardingActions.setEdited()
                  })}
                />
              </div>
              <div className='mt-16 flex justify-between gap-4'>
                <Button
                  onClick={handleClose}
                  className='w-full min-w-[160px] max-w-[160px]'
                  size='large'
                  variant='outlined'
                  >
                  {onboardingCardTranslations('Checkout.modalButton2')}
                </Button>
                <Button
                  type='submit'
                  form={FormKeys.UPDATE_ONBOARDING_CHECKOUT}
                  size='large'
                  className={cn('w-full min-w-[160px] max-w-[160px]', {
                    'hover:bg-gray-100': !edit
                  })}
                  disabled={!edit}
                  onClick={() => checkErrors()}
                  >
                  {project.remove.isLoading ? <Spinner className="w-5 h-5" /> : onboardingCardTranslations('Checkout.modalButton')}
                </Button>
              </div>
            </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
