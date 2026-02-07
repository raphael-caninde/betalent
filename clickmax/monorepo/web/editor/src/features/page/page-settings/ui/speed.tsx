import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import { tv } from 'tailwind-variants'
import type { z } from 'zod'
import { usePageContext } from '@/entities/page/model/context'
import * as SettingsBox from '@/entities/page/ui/settings-box'
import { Switch } from '@/shared/ui/switch'
import { speedSchema } from '../model/schemas'
import type { FormRef } from '../model/types'

type SettingsOptions = {
  title: string
  description: string
  value: keyof Form
}

const settingsOptions: SettingsOptions[] = [
  {
    title: 'Otimizar imagens',
    description:
      'Diminuir o tamanho dos arquivos de imagem fazendo com que o carregamento seja ainda mais rápido',
    value: 'isImageOptimizationEnabled',
  },
  {
    title: 'Otimizar JS (Minify & Compress)',
    description:
      'Diminuir o tamanho do arquivo JS fazendo com que o carregamento seja ainda mais rápido',
    value: 'isJSOptimizationEnabled',
  },
  {
    title: 'Otimizar CSS (Minify & Compress)',
    description:
      'Diminuir o tamanho do arquivo CSS fazendo com que o carregamento seja ainda mais rápido',
    value: 'isCSSOptimizationEnabled',
  },
  {
    title: 'Otimizar HTML (Minify & Compress)',
    description:
      'Diminuir o tamanho do arquivo HTML fazendo com que o carregamento seja ainda mais rápido',
    value: 'isHTMLOptimizationEnabled',
  },
  {
    title: 'Shimmer effect',
    description:
      'Efeito de carregamento animado. Essa opção aumenta a percepção de velocidade dos usuários e aumenta a velocidade',
    value: 'isShimmerEffectEnabled',
  },
  {
    title: 'Lazy loading',
    description:
      'Essa opção faz com que o carregamento das imagens seja dinâmico, dessa forma o carregando apenas as imagens',
    value: 'isLazyLoadingEnabled',
  },
]

const settingsStyles = tv({
  slots: {
    about: 'flex w-[464px] flex-col gap-6',
    label: 'text-sm font-medium',
  },
})

type Form = z.infer<typeof speedSchema>

export const SpeedSettings = React.forwardRef<FormRef>((_, ref) => {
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
    resolver: zodResolver(speedSchema),
    defaultValues: {
      isImageOptimizationEnabled: pageSnapshot.show.data?.configs?.isImageOptimizationEnabled,
      isJSOptimizationEnabled: pageSnapshot.show.data?.configs?.isJSOptimizationEnabled,
      isCSSOptimizationEnabled: pageSnapshot.show.data?.configs?.isCSSOptimizationEnabled,
      isHTMLOptimizationEnabled: pageSnapshot.show.data?.configs?.isHTMLOptimizationEnabled,
      isShimmerEffectEnabled: pageSnapshot.show.data?.configs?.isShimmerEffectEnabled,
      isLazyLoadingEnabled: pageSnapshot.show.data?.configs?.isLazyLoadingEnabled,
    },
  })

  const settings = {
    isImageOptimizationEnabled: watch('isImageOptimizationEnabled'),
    isJSOptimizationEnabled: watch('isJSOptimizationEnabled'),
    isCSSOptimizationEnabled: watch('isCSSOptimizationEnabled'),
    isHTMLOptimizationEnabled: watch('isHTMLOptimizationEnabled'),
    isShimmerEffectEnabled: watch('isShimmerEffectEnabled'),
    isLazyLoadingEnabled: watch('isLazyLoadingEnabled'),
  }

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
      {settingsOptions.map((setting) => (
        <SettingsBox.Root key={setting.value}>
          <div className={styles.about()}>
            <SettingsBox.Title>{setting.title}</SettingsBox.Title>

            <SettingsBox.Description>{setting.description}</SettingsBox.Description>
          </div>

          <SettingsBox.InputGroup className="self-start">
            <Switch
              className="cursor-pointer"
              checked={settings[setting.value]}
              onClick={() =>
                setValue(setting.value, !settings[setting.value], {
                  shouldDirty: true,
                })
              }
            />
            <p
              className={`${styles.label()}${
                settings[setting.value] ? 'text-gray-500' : 'text-gray-400'
              }`}
            >
              {settings[setting.value] ? 'Habilitado' : 'Desabilitado'}
            </p>
          </SettingsBox.InputGroup>
        </SettingsBox.Root>
      ))}
    </form>
  )
})

SpeedSettings.displayName = 'SpeedSettings'
