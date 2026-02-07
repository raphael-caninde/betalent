import { Input, Label } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEditor } from '@grapesjs/react'
import { zodResolver } from '@hookform/resolvers/zod'
import copy from 'copy-to-clipboard'
import type { ParseKeys } from 'i18next'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { z } from 'zod'
import { useListDomainsQuery } from '@/entities/domain/model/use-list-domain-query'
import { CodeManager, getHtml } from '@/entities/editor/lib/editor-helpers'
import { useEditorContext } from '@/entities/editor/model/context'
import { usePageContext } from '@/entities/page/model/context'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui/button'
import { Copy, ShareArrow } from '@/shared/ui/icons'
import { InputGroup } from '@/shared/ui/input-group'
import { ModalBase, ModalBody, ModalClose, ModalContainer } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import { Tooltip } from '@/shared/ui/tooltip'
import { publishPageSchema } from './model/publish-scheme'
import { TooltipV2 } from './model/tooltip'

type Form = z.infer<typeof publishPageSchema>

export const PagePublishModal = NiceModal.create(() => {
  const { visible, remove } = useModal()
  const { t } = useTranslation()

  const [isLoading, setIsLoading] = useState(false)

  const { snapshot: pageSnapshot, actions: pageState } = usePageContext()

  const page = pageSnapshot.show.data!

  const { data: domains } = useListDomainsQuery({
    projectSlug: page.projectSlug,
  })

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(publishPageSchema),
    values: {
      domainId: page.domainId,
      slug: page.slug,
      originalSlug: page.slug,
      originalDomainId: page.domainId,
    },
  })

  const domainId = watch('domainId')
  const domainName = domains?.find((domain) => domain.id === domainId)?.name
  const isClickmaxDomain = domains?.some((domain) => domain.origin === 'clickmax')
  const url = watch('slug')

  const platformBaseUrl = `${import.meta.env.VITE_PLATFORM_API_BASE_URL.replace('/api', '')}/`

  const handleClose = () => {
    remove()
  }

  const { actions: editorActions, snapshot: editorSnapshot } = useEditorContext()

  const editor = useEditor()

  async function handleUnpublish() {
    const response = await pageState.unpublish({
      pageSlug: page.slug,
      projectSlug: page.projectSlug,
    })

    if (response.error) {
      toast({
        type: 'error',
        title: 'Oops!',
        description:
          'Ocorreu um erro ao despublicar sua página, tente novamente em alguns minutos.',
      })
      return
    }

    toast({
      type: 'success',
      title: 'Página despublicada!',
      description: 'Sua página foi despublicada com sucesso e não está mais disponível online.',
    })

    handleClose()
  }

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true)
    editor.UndoManager.skip(() => {
      editor
        .getWrapper()
        ?.forEachChild((child) => child.removeAttributes(['data-buffer', 'data-metadata']))
    })

    const response = await editorActions.publish(page.id, {
      css: CodeManager.clearStyleGuide(editor.Css.getAll()),
      html: getHtml(editor),
      model: editor.storeData(),
    })

    const responseUpdate = await pageState.updatePagePublish({
      ...page,
      slug: data.slug,
      domainId: data.domainId,
      originalPageSlug: page.slug,
    })

    if (response.error || responseUpdate.error) {
      toast({
        type: 'error',
        title: 'Oops!',
        description: 'Ocorreu um erro ao publicar sua página, tente novamente em alguns minutos.',
      })
      setIsLoading(false)
      return
    }

    toast({
      type: 'success',
      title: 'Página salva!',
      description: 'Sua página foi salva com sucesso e será publicada dentro de alguns minutos.',
    })

    if (page?.slug !== data.slug) {
      window.top?.postMessage({ event: 'cm-editor/change-page', pageSlug: data.slug }, '*')
    }
    setIsLoading(false)
    handleClose()
  })

  return (
    <ModalBase open={visible} onClose={handleClose} contentClassName="max-w-[845px]">
      <div className="mb-4 flex justify-end">
        <ModalClose className="rounded-full bg-[#F9FAFB]" />
      </div>

      <ModalContainer className="relative">
        <ModalBody className="flex p-8">
          <div className="min-w-[190px] md:min-w-[240px]">
            <h4 className="font-manrope font-semibold text-[22px] text-black-base leading-6">
              Publicar página
            </h4>
          </div>
          <form
            className="flex flex-col gap-8"
            onSubmit={(e) => {
              setIsLoading(true)
              return void onSubmit(e)
            }}
          >
            <div className="flex flex-col gap-4">
              <h5 className="font-manrope font-semibold text-base text-black-base">
                Ao publicar, a página ficará disponível online e acessível ao público
              </h5>
              <p className="font-manrope font-medium text-black-base text-sm leading-none">
                Lembre-se de que qualquer alteração futura precisará ser publicada novamente para
                que seja refletida no site.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <InputGroup>
                <Label>Domínio</Label>
                <TooltipV2
                  message="Páginas dentro de um funil não podem ter o domínio modificado."
                  disabled={!page?.funnelId}
                >
                  <Select
                    className="h-[48px] border-gray-400 text-black-base"
                    value={domainId}
                    placeholder="Selecione um domínio"
                    options={
                      domains?.map((type) => ({
                        label: type.name,
                        value: type.id,
                      })) || []
                    }
                    onValueChange={(id) => {
                      return setValue('domainId', `${id}`)
                    }}
                    disabled={!!page?.funnelId}
                  />
                </TooltipV2>
              </InputGroup>

              <InputGroup>
                <Label>URL</Label>
                <Input.AdornmentWrapper
                  leftAdornment={
                    <Input.Adornment className="!h-[48px] flex items-center justify-center rounded-[50px_0px_0px_50px] border border-gray-400 px-6 py-4">
                      /
                    </Input.Adornment>
                  }
                >
                  <Input.Field
                    className="!h-[48px] !rounded-[0px_50px_50px_0px] !border-gray-400 border"
                    {...register('slug')}
                  />
                </Input.AdornmentWrapper>
                {errors.slug && (
                  <p className="font-manrope text-red-700 text-sm-">
                    {t((errors.slug?.message || '$empty') as ParseKeys)}
                  </p>
                )}
              </InputGroup>

              {domainName && url && (
                <div className="w-full">
                  <div className="relative flex h-56px w-full items-center justify-between rounded-full bg-gray-100 px-6 py-[10px] shadow-none">
                    <div className="flex w-full items-center justify-between gap-1 font-medium text-primary-500 text-sm tracking-tighter">
                      <p id="linkUrl" className="max-w-[465px] truncate">
                        https://{domainName}/{url}
                      </p>

                      <Tooltip message="Copiado" side="bottom">
                        <Copy
                          width={24}
                          height={24}
                          className="cursor-pointer stroke-primary-max"
                          onClick={() => copy(`https://${domainName}/${url}`)}
                        />
                      </Tooltip>
                    </div>
                  </div>
                </div>
              )}

              {url !== page.slug && (
                <p className="font-manrope font-medium text-[11px] text-gray-500 leading-3">
                  O editor vai recarregar momentaneamente devido a troca de slug.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <p className="font-manrope font-medium text-[11px] text-gray-500 leading-3">
                Não se esqueça de incluir o código de traqueamento dos seus anúncios.{' '}
                <button
                  type="button"
                  onClick={() => void NiceModal.show('page-settings')}
                  className="inline-flex w-fit gap-[6px] text-[#1D0092] underline"
                >
                  Saiba mais <ShareArrow className="text-primary-700" />
                </button>
              </p>

              {isClickmaxDomain && (
                <p className="font-manrope font-medium text-[11px] text-gray-500 leading-3">
                  Você ainda não tem um domínio próprio? Ele pode aumentar suas conversões, além de
                  não ser barrado por antivírus que bloqueiam URLs provisórias.
                  <a
                    href={`${platformBaseUrl}/domains`}
                    className="inline-flex w-fit gap-[6px] text-[#1D0092] underline"
                  >
                    Configurar domínio <ShareArrow className="text-primary-700" />
                  </a>
                </p>
              )}
            </div>

            <div className="h-[1px] w-full bg-gray-300" />

            <div className="flex w-full justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                color="black"
                className="max-w-[168px]"
                onClick={() => {
                  void handleUnpublish()
                }}
                disabled={pageSnapshot.unpublish.isLoading || !page?.published}
              >
                Despublicar
              </Button>
              <Button
                type="submit"
                disabled={
                  isLoading ||
                  editorSnapshot.publish.isLoading ||
                  pageSnapshot.updatePagePublish.isLoading
                }
                className="max-w-[168px]"
              >
                Publicar
              </Button>
            </div>
          </form>
        </ModalBody>
      </ModalContainer>
    </ModalBase>
  )
})
