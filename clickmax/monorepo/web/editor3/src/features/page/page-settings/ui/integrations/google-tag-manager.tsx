import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import { tv } from 'tailwind-variants'
import type { z } from 'zod'
import { usePageContext } from '@/entities/page/model/context'
import * as SettingsBox from '@/entities/page/ui/settings-box'
import type { ClosePayload, ConfirmationModalProps } from '@/shared/ui/confirmation-modal'
import { ConfirmationModal } from '@/shared/ui/confirmation-modal'
import { ArrowLeft, Trash } from '@/shared/ui/icons'
import { FormInput } from '@/shared/ui/input'
import { googleTagManagerSchema } from '../../model/schemas'
import type { FormRef, IntegrationProps } from '../../model/types'

const googleTagManagerStyles = tv({
  slots: {
    label: 'text[13px] w-[160px] font-semibold',
    inputSection: 'flex w-full items-center justify-between',
    input: 'w-[649px]',
    inputPlaceholder:
      'placeholder:text-[13px] placeholder:leading-[15.6px] placeholder:text-gray-600',
  },
})

type Form = z.infer<typeof googleTagManagerSchema>

export const GoogleTagManagerIntegration = React.forwardRef<FormRef, IntegrationProps>(
  ({ goBack }, ref) => {
    const { snapshot, actions } = usePageContext()

    const styles = googleTagManagerStyles()

    const page = snapshot.show.data!
    const googleTagManagerSettings = page?.configs?.googleTagManager
    const isActiveIntegration =
      googleTagManagerSettings !== undefined && Object.keys(googleTagManagerSettings).length > 0

    const {
      handleSubmit,
      register,
      formState: { errors, isDirty },
      reset,
    } = useForm<Form>({
      resolver: zodResolver(googleTagManagerSchema),
      mode: 'onBlur',
      defaultValues: {
        trackingId: googleTagManagerSettings?.trackingId,
      },
    })

    React.useImperativeHandle(ref, () => ({
      get isDirty() {
        return isDirty
      },
    }))

    const onSubmit = handleSubmit(async ({ ...data }) => {
      await actions.update({
        ...page,
        configs: {
          ...page?.configs,
          googleTagManager: {
            ...data,
          },
        },
      })

      reset(data)
    })

    async function onRemove() {
      const modalProps: ConfirmationModalProps = {
        cancelText: 'Cancelar',
        confirmText: 'Sim',
        title: 'Você tem certeza que deseja remover esta integração?',
      }

      const payload: ClosePayload = await NiceModal.show(ConfirmationModal, modalProps)

      if (payload.confirm) {
        await actions.update({
          ...page,
          configs: {
            ...page?.configs,
            googleTagManager: {},
          },
        })
        goBack()
      }

      payload.remove()
    }

    return (
      <div>
        <div className="flex w-full justify-between">
          <button
            className="flex items-center gap-2 font-extrabold text-primary-600 text-sm"
            onClick={goBack}
          >
            <ArrowLeft className="stroke-primary-600" /> Voltar para integrações
          </button>

          {isActiveIntegration && (
            <button
              className="flex items-center gap-2 font-extrabold text-red-600 text-sm"
              onClick={() => void onRemove()}
            >
              <Trash className="stroke-red-600" />
              Remover integração
            </button>
          )}
        </div>

        <form
          className="mt-8 mb-4 flex flex-col gap-6"
          onSubmit={(e) => void onSubmit(e)}
          id="page-settings"
        >
          <div className="mb-6 flex flex-col gap-2">
            <SettingsBox.Title>Google Tag Manager</SettingsBox.Title>
            <SettingsBox.Description className="font-semibold text-gray-800 leading-[16.8px]">
              <ol className="list-decimal pl-4">
                <li>Informe a ID de rastreamento do Google Tag Manager</li>
              </ol>
            </SettingsBox.Description>
          </div>

          <SettingsBox.Root column>
            <div className={styles.inputSection()}>
              <SettingsBox.Title className={`${errors.trackingId ? 'pb-6' : ''}${styles.label()}`}>
                ID de rastreamento do Google Tag Manager*
              </SettingsBox.Title>

              <SettingsBox.InputGroup className={styles.input()}>
                <div className="w-full">
                  <FormInput
                    className={styles.inputPlaceholder()}
                    placeholder="Digite a ID de rastreamento do Google Tag Manager"
                    error={errors.trackingId?.message}
                    {...register('trackingId')}
                  />
                </div>
              </SettingsBox.InputGroup>
            </div>
          </SettingsBox.Root>
        </form>
      </div>
    )
  },
)

GoogleTagManagerIntegration.displayName = 'GoogleTagManagerIntegration'
