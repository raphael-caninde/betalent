import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { usePageContext } from '@/entities/page/model/context'
import * as SettingsBox from '@/entities/page/ui/settings-box'
import { FormInput } from '@/shared/ui/input'
import { TextArea } from '@/shared/ui/text-area'
import { pageCodeSchema } from '../model/schemas'
import type { FormRef } from '../model/types'

type Form = z.infer<typeof pageCodeSchema>

export const PageCodeSettings = React.forwardRef<FormRef>((_, ref) => {
  const { snapshot: pageSnapshot, actions: pageState } = usePageContext()

  const page = pageSnapshot.show.data!

  const {
    register,
    handleSubmit,
    formState: { isDirty },
    reset,
  } = useForm<Form>({
    resolver: zodResolver(pageCodeSchema),
    defaultValues: {
      codeName: pageSnapshot.show.data?.configs?.codeName || '',
      code: pageSnapshot.show.data?.configs?.code || '',
    },
  })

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
      <SettingsBox.Root column>
        <SettingsBox.Title>Nome do código</SettingsBox.Title>

        <SettingsBox.InputGroup>
          <SettingsBox.Description>Identificação do código</SettingsBox.Description>

          <FormInput placeholder="Digite o nome do código" {...register('codeName')} />
        </SettingsBox.InputGroup>
      </SettingsBox.Root>

      <SettingsBox.Root column>
        <SettingsBox.Title>Código</SettingsBox.Title>

        <SettingsBox.InputGroup className="items-start">
          <SettingsBox.Description>Adicione o código na área</SettingsBox.Description>

          <TextArea
            className="h-[228px] placeholder:text-[13px] placeholder:text-gray-600"
            placeholder="Digite o código aqui"
            {...register('code')}
          />
        </SettingsBox.InputGroup>
      </SettingsBox.Root>
    </form>
  )
})

PageCodeSettings.displayName = 'PageCodeSettings'
