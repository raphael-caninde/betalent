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
import { Select } from '@/shared/ui/select'
import { metaSchema } from '../../model/schemas'
import { eventTypes, type FormRef, type IntegrationProps } from '../../model/types'

const metaStyles = tv({
  slots: {
    label: 'text[13px] w-[160px] font-semibold',
    inputSection: 'flex w-full items-center justify-between',
    input: 'w-[649px]',
    inputPlaceholder:
      'placeholder:text-[13px] placeholder:leading-[15.6px] placeholder:text-gray-600',
  },
})

type Form = z.infer<typeof metaSchema>

export const MetaIntegration = React.forwardRef<FormRef, IntegrationProps>(({ goBack }, ref) => {
  const { snapshot, actions } = usePageContext()

  const styles = metaStyles()

  const page = snapshot.show.data!
  const metaSettings = page?.configs?.meta
  const isActiveIntegration = metaSettings !== undefined && Object.keys(metaSettings).length > 0

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    formState: { errors, isDirty },
    reset,
  } = useForm<Form>({
    resolver: zodResolver(metaSchema),
    mode: 'onBlur',
    defaultValues: {
      trackingId: metaSettings?.trackingId || '',
      token: metaSettings?.token || '',
      accessEvent: metaSettings?.accessEvent || '',
      testEventCode: metaSettings?.testEventCode || '',
      formConversionEvent: metaSettings?.formConversionEvent || '',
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
        meta: {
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
          meta: {},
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
          <SettingsBox.Title>Meta</SettingsBox.Title>
          <SettingsBox.Description className="font-semibold text-gray-800 leading-[16.8px]">
            <ol className="list-decimal pl-4">
              <li>Preencha o campo com a ID de rastreamento do Facebook API</li>
              <li>Digite o Token do Facebook API</li>
              <li>Escolha o Evento de Acesso</li>
              <li>Informe o código de Evento de Teste</li>
              <li>Escolha o Evento de Conversão de formulário</li>
            </ol>
          </SettingsBox.Description>
        </div>

        <SettingsBox.Root column>
          <div className={styles.inputSection()}>
            <SettingsBox.Title className={`${errors.trackingId ? 'pb-6' : ''}${styles.label()}`}>
              ID de rastreamento do Facebook API*
            </SettingsBox.Title>

            <SettingsBox.InputGroup className={styles.input()}>
              <div className="w-full">
                <FormInput
                  className={styles.inputPlaceholder()}
                  placeholder="Digite a ID de rastreamento do Facebook API"
                  error={errors.trackingId?.message}
                  {...register('trackingId')}
                />
              </div>
            </SettingsBox.InputGroup>
          </div>

          <div className={styles.inputSection()}>
            <SettingsBox.Title className={`mt-3 self-start ${styles.label()}`}>
              Token do Facebook API
            </SettingsBox.Title>
            <SettingsBox.InputGroup className={styles.input()}>
              <div className="w-full">
                <FormInput
                  className={styles.inputPlaceholder()}
                  placeholder="Digite o Token do Facebook API"
                  {...register('token')}
                />
              </div>
            </SettingsBox.InputGroup>
          </div>

          <div className={styles.inputSection()}>
            <SettingsBox.Title className={`mt-3 self-start ${styles.label()}`}>
              Evento de Acesso*
            </SettingsBox.Title>
            <SettingsBox.InputGroup className={`${styles.input()} flex-col`}>
              <div className="w-full">
                <Select
                  value={watch('accessEvent')}
                  placeholder={'Selecione o Evento de Acesso'}
                  options={eventTypes.map((type) => ({
                    label: type.label,
                    value: type.code,
                  }))}
                  onValueChange={(value) => setValue('accessEvent', value)}
                />
              </div>
              {errors.accessEvent?.message && (
                <span
                  className="flex w-full self-start font-semibold text-red-800 text-xs"
                  role="alert"
                >
                  {errors.accessEvent?.message}
                </span>
              )}
            </SettingsBox.InputGroup>
          </div>

          <div className={styles.inputSection()}>
            <SettingsBox.Title className={`mt-3 self-start ${styles.label()}`}>
              Código de Evento de Teste
            </SettingsBox.Title>
            <SettingsBox.InputGroup className={styles.input()}>
              <div className="w-full">
                <FormInput
                  className={styles.inputPlaceholder()}
                  placeholder="Digite o Código de Evento de Teste"
                  {...register('testEventCode')}
                />
              </div>
            </SettingsBox.InputGroup>
          </div>

          <div className={styles.inputSection()}>
            <SettingsBox.Title className={`mt-3 self-start ${styles.label()}`}>
              Evento de Conversão de Formulário
            </SettingsBox.Title>
            <SettingsBox.InputGroup className={styles.input()}>
              <div className="w-full">
                <Select
                  value={watch('formConversionEvent')}
                  placeholder={'Não utilizar evento de conversão'}
                  options={eventTypes.map((type) => ({
                    label: type.label,
                    value: type.code,
                  }))}
                  onValueChange={(value) => setValue('formConversionEvent', value)}
                />
              </div>
            </SettingsBox.InputGroup>
          </div>
        </SettingsBox.Root>
      </form>
    </div>
  )
})

MetaIntegration.displayName = 'MetaIntegration'
