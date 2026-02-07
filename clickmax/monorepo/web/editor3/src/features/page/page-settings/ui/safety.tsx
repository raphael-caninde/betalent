import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import { tv } from 'tailwind-variants'
import type { z } from 'zod'
import { usePageContext } from '@/entities/page/model/context'
import * as SettingsBox from '@/entities/page/ui/settings-box'
import { Switch } from '@/shared/ui/switch'
import { safetySchema } from '../model/schemas'
import type { FormRef } from '../model/types'

const settingsStyles = tv({
  slots: {
    about: 'flex flex-col gap-6',
    label: 'text-sm font-medium',
  },
})

type Form = z.infer<typeof safetySchema>

export const SafetySettings = React.forwardRef<FormRef>((_, ref) => {
  const { snapshot: pageSnapshot, actions: pageState } = usePageContext()
  const page = pageSnapshot.show.data!
  const styles = settingsStyles()

  const {
    setValue,
    watch,
    handleSubmit,
    formState: { isDirty },
    reset,
  } = useForm<Form>({
    resolver: zodResolver(safetySchema),
    defaultValues: {
      isFormDataEncryptionEnabled: pageSnapshot.show.data?.configs?.isFormDataEncryptionEnabled,
      isSSLEnabled: pageSnapshot.show.data?.configs?.isSSLEnabled,
    },
  })

  const isFormDataEncryptionEnabled = watch('isFormDataEncryptionEnabled')
  const isSSLEnabled = watch('isSSLEnabled')

  React.useImperativeHandle(ref, () => ({
    get isDirty() {
      return isDirty
    },
  }))

  const onSubmit = handleSubmit(async ({ ...data }) => {
    await pageState.update({
      ...page,
      configs: {
        ...page?.configs,
        ...data,
      },
    })

    reset(data)
  })

  return (
    <form id="page-settings" className="flex flex-col gap-6" onSubmit={(e) => void onSubmit(e)}>
      <div className="mb-6 flex flex-col gap-2">
        <SettingsBox.Title>Segurança</SettingsBox.Title>

        <SettingsBox.Description>
          Informe as configurações de segurança da página
        </SettingsBox.Description>
      </div>

      <SettingsBox.Root>
        <div className={styles.about()}>
          <SettingsBox.Title>Criptografia de dados em formulários</SettingsBox.Title>

          <SettingsBox.Description>
            Caso sua página capte dados de leads ou clientes através de um <br /> formulário criado
            diretamente no GreatPages
          </SettingsBox.Description>
        </div>

        <SettingsBox.InputGroup className="self-start">
          <Switch
            className="cursor-pointer"
            checked={isFormDataEncryptionEnabled}
            onClick={() =>
              setValue('isFormDataEncryptionEnabled', !isFormDataEncryptionEnabled, {
                shouldDirty: true,
              })
            }
          />
          <p
            className={`${styles.label()}${
              isFormDataEncryptionEnabled ? 'text-gray-500' : 'text-gray-400'
            }`}
          >
            {isFormDataEncryptionEnabled ? 'Habilitado' : 'Desabilitado'}
          </p>
        </SettingsBox.InputGroup>
      </SettingsBox.Root>

      <SettingsBox.Root>
        <div className={styles.about()}>
          <SettingsBox.Title>SSL</SettingsBox.Title>

          <SettingsBox.Description>
            Ativar o certificado SSL (HTTPS) nesta página
          </SettingsBox.Description>
        </div>

        <SettingsBox.InputGroup className="self-start">
          <Switch
            className="cursor-pointer"
            checked={isSSLEnabled}
            onClick={() =>
              setValue('isSSLEnabled', !isSSLEnabled, {
                shouldDirty: true,
              })
            }
          />
          <p className={`${styles.label()}${isSSLEnabled ? 'text-gray-500' : 'text-gray-400'}`}>
            {isSSLEnabled ? 'Habilitado' : 'Desabilitado'}
          </p>
        </SettingsBox.InputGroup>
      </SettingsBox.Root>
    </form>
  )
})

SafetySettings.displayName = 'SafetySettings'
