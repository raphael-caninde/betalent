import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { Controller, useForm } from 'react-hook-form'
import { tv } from 'tailwind-variants'
import type { z } from 'zod'
import { usePageContext } from '@/entities/page/model/context'
import * as SettingsBox from '@/entities/page/ui/settings-box'
import { getFileNameFromUrl } from '@/shared/lib/file-helpers'
import type { ClosePayload, ConfirmationModalProps } from '@/shared/ui/confirmation-modal'
import { ConfirmationModal } from '@/shared/ui/confirmation-modal'
import { ArrowLeft, LeftCornerPosition, RightCornerPosition, Trash } from '@/shared/ui/icons'
import { InternationalPhone } from '@/shared/ui/international-phone'
import * as RadioGroup from '@/shared/ui/radio-group'
import { TextArea } from '@/shared/ui/text-area'
import { whatsappSchema } from '../../model/schemas'
import type { FormRef, IntegrationProps } from '../../model/types'

const whatsappStyles = tv({
  slots: {
    label: 'text[13px] font-semibold',
    inputSection: 'flex w-full items-center justify-between',
    input: 'w-[649px]',
  },
})

type Form = z.infer<typeof whatsappSchema>

const whatsappIcons = ['whatsapp-green', 'whatsapp-white', 'whatsapp-black']

export const WhatsAppIntegration = React.forwardRef<FormRef, IntegrationProps>(
  ({ goBack }, ref) => {
    const { snapshot, actions } = usePageContext()

    const styles = whatsappStyles()

    const page = snapshot.show.data!
    const whatsappSettings = page?.configs?.whatsapp
    const isActiveIntegration =
      whatsappSettings !== undefined && Object.keys(whatsappSettings).length > 0

    const {
      control,
      handleSubmit,
      register,
      watch,
      setValue,
      formState: { errors, isDirty },
      reset,
    } = useForm<Form>({
      resolver: zodResolver(whatsappSchema),
      mode: 'onBlur',
      defaultValues: {
        message: whatsappSettings?.message || '',
        number: whatsappSettings?.number || '',
        icon: whatsappSettings?.iconUrl
          ? getFileNameFromUrl(whatsappSettings?.iconUrl).replace('.png', '')
          : whatsappIcons[0],
        position: whatsappSettings?.position || 'bottom-right',
      },
    })

    React.useImperativeHandle(ref, () => ({
      get isDirty() {
        return isDirty
      },
    }))

    const onSubmit = handleSubmit(async ({ icon, position, ...data }) => {
      await actions.update({
        ...page,
        configs: {
          ...page?.configs,
          whatsapp: {
            ...data,
            iconUrl: `https://cdn.clickmax.io/images/${icon}.png`,
            position,
          },
        },
      })

      reset({ ...data, icon, position })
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
            whatsapp: {},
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
            <SettingsBox.Title>WhatsApp</SettingsBox.Title>
            <SettingsBox.Description className="font-semibold text-gray-800 leading-[16.8px]">
              <ol className="list-decimal pl-4">
                <li>
                  Preencha o campo com o número WhatsApp que seus usuários entrarão em contato
                </li>
                <li>
                  Digite qual mensagem padrão você deseja que seus usuários visualizem ao entrar em
                  contato
                </li>
                <li>Escolha a estilização do botão WhatsApp que aparecerá na tela do seu site</li>
              </ol>
            </SettingsBox.Description>
          </div>

          <SettingsBox.Root column>
            <div className={styles.inputSection()}>
              <SettingsBox.Title className={`${errors.number ? 'pb-6' : ''}${styles.label()}`}>
                Número de contato*
              </SettingsBox.Title>

              <SettingsBox.InputGroup className={styles.input()}>
                <div className="w-full">
                  <Controller
                    control={control}
                    name="number"
                    render={({ field: { onBlur, onChange, value } }) => (
                      <InternationalPhone onBlur={onBlur} onChange={onChange} value={value} />
                    )}
                  />
                  {errors.number?.message && (
                    <span className="mt-2 font-semibold text-red-800 text-xs">
                      {errors.number.message}
                    </span>
                  )}
                </div>
              </SettingsBox.InputGroup>
            </div>

            <div className={styles.inputSection()}>
              <SettingsBox.Title className={`mt-3 self-start ${styles.label()}`}>
                Mensagem padrão
              </SettingsBox.Title>
              <SettingsBox.InputGroup className={styles.input()}>
                <TextArea
                  className="h-[114px] leading-[15.6px] placeholder:text-[13px]"
                  {...register('message')}
                  maxLength={1200}
                  value={watch('message')}
                  placeholder="Olá, gostaria de ajuda com..."
                />
              </SettingsBox.InputGroup>
            </div>

            <div className={styles.inputSection()}>
              <SettingsBox.Title className={styles.label()}>Estilo do ícone</SettingsBox.Title>

              <SettingsBox.InputGroup className={styles.input()}>
                <RadioGroup.Root
                  value={watch('icon')}
                  onValueChange={(value) => setValue('icon', value)}
                >
                  {whatsappIcons.map((icon) => (
                    <RadioGroup.Item key={icon} value={icon} className="max-w-[143px]">
                      <img src={`https://cdn.clickmax.io/images/${icon}.png`} className="h-6 w-6" />
                    </RadioGroup.Item>
                  ))}
                </RadioGroup.Root>
              </SettingsBox.InputGroup>
            </div>

            <div className={styles.inputSection()}>
              <SettingsBox.Title className={styles.label()}>Posição do ícone</SettingsBox.Title>

              <SettingsBox.InputGroup className={styles.input()}>
                <RadioGroup.Root
                  value={watch('position')}
                  onValueChange={(value) => setValue('position', value)}
                >
                  <RadioGroup.Item value="bottom-left" className="max-w-[143px]">
                    <LeftCornerPosition width={143.5} height={24} />
                  </RadioGroup.Item>

                  <RadioGroup.Item value="bottom-right" className="max-w-[143px]">
                    <RightCornerPosition width={143.5} height={24} />
                  </RadioGroup.Item>
                </RadioGroup.Root>
              </SettingsBox.InputGroup>
            </div>
          </SettingsBox.Root>
        </form>
      </div>
    )
  },
)

WhatsAppIntegration.displayName = 'WhatsAppIntegration'
