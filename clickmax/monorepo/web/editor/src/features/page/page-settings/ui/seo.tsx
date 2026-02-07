import { zodResolver } from '@hookform/resolvers/zod'
import React, { useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { tv } from 'tailwind-variants'
import type { z } from 'zod'
import { usePageContext } from '@/entities/page/model/context'
import { PageImageDropzone } from '@/entities/page/ui/image-dropzone'
import * as SettingsBox from '@/entities/page/ui/settings-box'
import { toast } from '@/shared/lib/toast'
import { verifyImageUrl } from '@/shared/lib/url-helpers'
import { FormInput } from '@/shared/ui/input'
import { Switch } from '@/shared/ui/switch'
import { TextArea } from '@/shared/ui/text-area'
import { seoSchema } from '../model/schemas'
import type { FormRef } from '../model/types'

const seoStyles = tv({
  slots: {
    description: 'w-[230px] leading-[16.8px]',
    inputPlaceholder:
      'placeholder:text-[13px] placeholder:leading-[15.6px] placeholder:text-gray-600',
  },
})

type Form = z.infer<typeof seoSchema>

export const SeoSettings = React.forwardRef<FormRef>((_, ref) => {
  const { snapshot: pageSnapshot, actions: pageState } = usePageContext()
  const pageParams = pageSnapshot.show.params!
  const styles = seoStyles()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
    reset,
  } = useForm<Form>({
    resolver: zodResolver(seoSchema),
    defaultValues: {
      seoName: pageSnapshot.show.data?.seoName || pageSnapshot.show.data?.name || '',
      seoDescription: pageSnapshot.show.data?.seoDescription || '',
      seoKeyWords: pageSnapshot.show.data?.seoKeyWords || '',
      isSearchEnginesEnabled: pageSnapshot.show.data?.isSearchEnginesEnabled,
    },
  })

  const isSearchEnginesEnabled = watch('isSearchEnginesEnabled')

  React.useImperativeHandle(ref, () => ({
    get isDirty() {
      return isDirty
    },
  }))

  const onSubmit = handleSubmit(async (data) => {
    await pageState.update({
      ...pageSnapshot.show.data!,
      ...data,
    })
    reset(data)
  })

  const onDrop = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return
      const { error } = await pageState.uploadImage({
        file: files[0] as File,
        ...pageParams,
        type: 'favicon',
      })

      if (!error) {
        toast({
          title: 'Fav icon atualizado',
          description: 'Seu favicon foi atualizado com sucesso!',
        })

        return
      }

      toast({
        type: 'error',
        title: 'Oops!',
        description: error,
      })
    },
    [pageState, pageParams],
  )

  async function onRemove() {
    const { error } = await pageState.deleteImage({
      ...pageParams,
      type: 'favicon',
    })

    if (!error) {
      toast({
        title: 'Fav icon removido',
        description: 'o fav icon foi removido com sucesso!',
      })

      return
    }

    toast({
      type: 'error',
      title: 'Oops!',
      description: error,
    })
  }

  const faviconUrl = pageSnapshot.show.data?.favIconUrl
  const isFaviconPlaceholderUrl = verifyImageUrl(faviconUrl)

  return (
    <form id="page-settings" className="flex flex-col gap-6" onSubmit={(e) => void onSubmit(e)}>
      <section className="flex w-full flex-row gap-5">
        <SettingsBox.Root className="flex w-full items-start">
          <section className="flex flex-col gap-6">
            <SettingsBox.Title>Habilitar buscadores</SettingsBox.Title>
            <SettingsBox.Description className={styles.description()}>
              Habilitar que a página apareça nos <br />
              resultados de busca do Google, <br />
              Bing, Yahoo, etc.
            </SettingsBox.Description>
          </section>

          <SettingsBox.InputGroup>
            <Switch
              className="cursor-pointer"
              checked={isSearchEnginesEnabled}
              onClick={() =>
                setValue('isSearchEnginesEnabled', !isSearchEnginesEnabled, {
                  shouldDirty: true,
                })
              }
            />
          </SettingsBox.InputGroup>
        </SettingsBox.Root>

        <SettingsBox.Root className="w-full">
          <SettingsBox.Heading>
            <SettingsBox.Title>Adicionar Fav Icon</SettingsBox.Title>
            <SettingsBox.Description className={styles.description()}>
              Ícone exibido na aba do navegador. <br />
              Tamanho: 256px / 256px <br />
              Formato: PNG, ICO. <br />{' '}
            </SettingsBox.Description>
          </SettingsBox.Heading>

          <PageImageDropzone
            onRemove={onRemove}
            onDrop={(files) => void onDrop(files)}
            src={isFaviconPlaceholderUrl ? undefined : faviconUrl}
            accept={{
              'image/png': [],
              'image/x-icon': [],
            }}
          />
        </SettingsBox.Root>
      </section>

      <SettingsBox.Root column>
        <SettingsBox.Title>Título da página</SettingsBox.Title>

        <SettingsBox.InputGroup>
          <SettingsBox.Description className={styles.description()}>
            Título que aparece na aba do <br />
            navegador
          </SettingsBox.Description>

          <FormInput
            className={styles.inputPlaceholder()}
            placeholder="Digite o título da página"
            error={errors.seoName?.message}
            {...register('seoName')}
          />
        </SettingsBox.InputGroup>
      </SettingsBox.Root>

      <SettingsBox.Root column>
        <SettingsBox.Title>Descrição da página</SettingsBox.Title>

        <SettingsBox.InputGroup>
          <SettingsBox.Description className={styles.description()}>
            Resumo do conteúdo da página que <br />
            aparece nos resultados de busca
          </SettingsBox.Description>

          <FormInput
            className={styles.inputPlaceholder()}
            placeholder="Digite a descrição para buscas na internet"
            {...register('seoDescription')}
          />
        </SettingsBox.InputGroup>
      </SettingsBox.Root>

      <SettingsBox.Root column>
        <SettingsBox.Title>Palavras-chave da página</SettingsBox.Title>

        <SettingsBox.InputGroup>
          <SettingsBox.Description className={styles.description()}>
            Principais palavras que descrevem <br />o que tem dentro da página, <br />
            separadas por vírgula ( , ) <br />
            Ex.: Sistemas para criação de <br />
            páginas, Criar páginas online
          </SettingsBox.Description>

          <TextArea
            className={`h-[102px] ${styles.inputPlaceholder()}`}
            placeholder="Digite a palavra-chave"
            {...register('seoKeyWords')}
          />
        </SettingsBox.InputGroup>
      </SettingsBox.Root>
    </form>
  )
})

SeoSettings.displayName = 'SeoSettings'
