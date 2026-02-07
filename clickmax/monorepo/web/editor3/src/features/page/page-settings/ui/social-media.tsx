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
import { socialMediaSchema } from '../model/schemas'
import type { FormRef } from '../model/types'

const socialMedia = tv({
  slots: {
    description: 'leading-[16.8px]',
    inputPlaceholder:
      'placeholder:text-[13px] placeholder:leading-[15.6px] placeholder:text-gray-600',
  },
})

type Form = z.infer<typeof socialMediaSchema>

export const SocialMediaSettings = React.forwardRef<FormRef>((_, ref) => {
  const { snapshot: pageSnapshot, actions: pageState } = usePageContext()
  const pageParams = pageSnapshot.show.params!
  const styles = socialMedia()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
    reset,
  } = useForm<Form>({
    resolver: zodResolver(socialMediaSchema),
    defaultValues: {
      socialMediaShareCompanyName: pageSnapshot.show.data?.socialMediaShareCompanyName || '',
      socialMediaShareTitle: pageSnapshot.show.data?.socialMediaShareTitle || '',
      socialMediaShareDescription: pageSnapshot.show.data?.socialMediaShareDescription || '',
    },
  })

  React.useImperativeHandle(ref, () => ({
    get isDirty() {
      return isDirty
    },
  }))

  const onSubmit = handleSubmit(async (data) => {
    await pageState.update({ ...pageSnapshot.show.data!, ...data })
    reset(data)
  })

  const onDrop = useCallback(
    async (files: File[]) => {
      const { error } = await pageState.uploadImage({
        file: files[0]!,
        ...pageParams,
        type: 'seo',
      })

      if (!error) {
        toast({
          title: 'Thumb atualizada',
          description: 'Sua thumb foi atualizada com sucesso!',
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
      type: 'seo',
    })

    if (!error) {
      toast({
        title: 'Thumb removida',
        description: 'A thumbnail foi removida com sucesso!',
      })

      return
    }

    toast({
      type: 'error',
      title: 'Oops!',
      description: error,
    })
  }

  const thumbUrl = pageSnapshot.show.data?.ogImageUrl
  const isThumbPlaceholderUrl = verifyImageUrl(thumbUrl)

  return (
    <div className="flex flex-col gap-6">
      <SettingsBox.Root>
        <SettingsBox.Heading>
          <SettingsBox.Title>Thumbnail</SettingsBox.Title>
          <SettingsBox.Description>
            Miniatura que fornece uma prévia visual do conteúdo principal <br />
          </SettingsBox.Description>
        </SettingsBox.Heading>

        <PageImageDropzone
          onDrop={(files) => void onDrop(files)}
          shape="rounded-rectangle"
          src={isThumbPlaceholderUrl ? undefined : thumbUrl}
          onRemove={onRemove}
          accept={{
            'image/jpeg': [],
            'image/png': [],
            'image/webp': [],
            'image/heic': [],
            'image/jfif': [],
            'image/avif': [],
          }}
        />
      </SettingsBox.Root>

      <SettingsBox.Root column>
        <SettingsBox.Heading className="max-w-full gap-4">
          <SettingsBox.Title>Informações sociais</SettingsBox.Title>
          <SettingsBox.Description className={styles.description()}>
            Configure as informações que irão aparecer ao compartilhar o link da página nas redes
            sociais
          </SettingsBox.Description>
        </SettingsBox.Heading>

        <form
          id="page-settings"
          className="flex flex-col justify-center gap-4"
          onSubmit={(e) => void onSubmit(e)}
        >
          <SettingsBox.InputGroup>
            <SettingsBox.Description className={`pb-6 ${styles.description()}`}>
              Informe o nome da empresa*
            </SettingsBox.Description>
            <FormInput
              className={styles.inputPlaceholder()}
              value={watch('socialMediaShareCompanyName')}
              placeholder="Digite o nome da empresa"
              maxLength={60}
              {...register('socialMediaShareCompanyName')}
              error={errors.socialMediaShareCompanyName?.message}
            />
          </SettingsBox.InputGroup>

          <SettingsBox.InputGroup>
            <SettingsBox.Description
              className={`${errors.socialMediaShareTitle ? 'pb-6' : ''}${styles.description()}`}
            >
              Título do compartilhamento*
            </SettingsBox.Description>
            <FormInput
              className={styles.inputPlaceholder()}
              value={watch('socialMediaShareTitle')}
              placeholder="Digite o título do compartilhamento"
              {...register('socialMediaShareTitle')}
              error={errors.socialMediaShareTitle?.message}
            />
          </SettingsBox.InputGroup>

          <SettingsBox.InputGroup>
            <SettingsBox.Description className={`pb-6 ${styles.description()}`}>
              Descrição do compartilhamento*
            </SettingsBox.Description>
            <FormInput
              className={styles.inputPlaceholder()}
              value={watch('socialMediaShareDescription')}
              placeholder="Digite a descrição do compartilhamento"
              maxLength={60}
              {...register('socialMediaShareDescription')}
              error={errors.socialMediaShareDescription?.message}
            />
          </SettingsBox.InputGroup>
        </form>
      </SettingsBox.Root>
    </div>
  )
})

SocialMediaSettings.displayName = 'SocialMediaSettings'
