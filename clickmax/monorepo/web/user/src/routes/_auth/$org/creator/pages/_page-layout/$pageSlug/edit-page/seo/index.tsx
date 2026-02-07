import { Button, Icons, Input, Label, SectionBox, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Spinner from '@/components/atoms/spinner'
import FileDrop from '@/components/molecules/file-drop'
import useRouterHook from '@/hook/use-router'
import PageSchema from '@/schemas/page'
import { changeSeoImageMutation, useEditPageMutation } from '@/services/pages/use-pages-mutation'
import { useShowPageQuery } from '@/services/pages/use-pages-query'
import { appToast } from '@/shared/ui/toast'

export const Route = createFileRoute(
  '/_auth/$org/creator/pages/_page-layout/$pageSlug/edit-page/seo/',
)({
  component: Seo,
})

function Seo() {
  const { t: translations } = useTranslation()
  const t = translations('PagesProperties', { returnObjects: true })

  const { projectSlug, pageSlug } = useRouterHook()

  const { mutateAsync: editPage, isPending } = useEditPageMutation()
  const { mutateAsync: changeSeoImage, isPending: isPendingChangeSeoImage } =
    changeSeoImageMutation()
  const { data: showPage, isPending: isPendingShowPage } = useShowPageQuery({
    projectSlug,
    pageSlug,
  })

  const srcWithPreventCache = `${showPage?.ogImageUrl}?${Date.now()}`

  const [seoName, setSeoName] = useState('')
  const [seoDescription, setSeoDescription] = useState('')

  const handleChangeFile = async (files: File[]) => {
    const file = files[0]

    if (!file) return

    const reader = new FileReader()

    reader.onload = (event) => {
      const image = new Image()
      if (event.target && typeof event.target.result === 'string') {
        image.src = event.target.result
      }
      image.onload = async () => {
        if (image.width > 3000 || image.height > 3000) {
          appToast.error({
            title: t.Seo.Toast.title,
            description: t.Seo.Toast.description,
          })
          return
        }

        if (file.size > 2048 * 1024) {
          appToast.error({
            title: t.Seo.Toast.title2,
            description: t.Seo.Toast.description2,
          })
          return
        }

        await changeSeoImage({
          projectSlug,
          pageSlug,
          file,
        }).then(() => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
        })
      }
    }

    reader.readAsDataURL(file)
  }

  const { handleSubmit, register, setValue } = useForm({
    resolver: zodResolver(PageSchema.editSEO),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (payload) => {
    await editPage(
      {
        projectSlug,
        pageSlug,
        domainId: showPage?.domainId,
        name: showPage?.name,
        description: showPage?.description,
        type: showPage?.type,
        script: showPage?.script,
        body: showPage?.body,
        slug: showPage?.slug,
        ...payload,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
        },
      },
    )
  })

  useEffect(() => {
    if (showPage) {
      setValue('seoName', showPage.seoName || showPage.name)
      setValue('seoDescription', showPage.seoDescription || showPage.description || '')
    }
  }, [showPage])

  const [hover, setHover] = useState(false)

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-8 rounded-lg p-4 [background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]"
    >
      <div className="flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <p className="font-semibold text-[#4D5258]">{t.labelSave}</p>
        </div>

        <Button
          disabled={isPending}
          isLoading={isPending}
          type="submit"
          className="w-full min-w-[288px]"
        >
          {t.save}
        </Button>
      </div>

      <SectionBox.Assembled title={t.Seo.title} subtitle={t.Seo.desc}>
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="seoName"
              required
            >
              {t.Seo.name}
            </Label>
            <Input.Field
              {...register('seoName')}
              placeholder={t.Seo.name}
              id="seoName"
              onChange={(e) => {
                setSeoName(e.target.value)
              }}
            />
          </div>

          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="seoDescription"
            >
              {t.Seo.description}
            </Label>
            <TextArea
              {...register('seoDescription')}
              id="seoDescription"
              onChange={(e) => {
                setSeoDescription(e.target.value)
              }}
            />
          </div>

          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="seoDescription"
            >
              {t.Seo.image}
            </Label>
            <div className="h-[258px] w-full max-w-[258px] rounded border border-[#D7DDE6]">
              {showPage?.ogImageUrl ? (
                <div
                  onMouseEnter={() => setHover(true)}
                  onMouseLeave={() => setHover(false)}
                  className="relative flex h-full w-full items-center justify-center overflow-hidden rounded"
                >
                  {isPendingChangeSeoImage || isPendingShowPage ? (
                    <Spinner className="border border-dashed fill-black-base" />
                  ) : (
                    <img
                      key={srcWithPreventCache}
                      src={srcWithPreventCache}
                      width={258}
                      height={258}
                      alt={
                        seoName ||
                        showPage?.seoName ||
                        showPage?.name ||
                        t.Data.Seo.Image.altFallback
                      }
                    />
                  )}

                  <div
                    className={`absolute flex h-full w-full flex-wrap items-center justify-center bg-[#2c2c2caa] opacity-${hover ? 100 : 0} transition-opacity`}
                  >
                    <div className="flex w-full flex-wrap items-center justify-center gap-4">
                      <FileDrop
                        disabled={isPendingChangeSeoImage}
                        fileDropConfig={{
                          onDrop: handleChangeFile,
                          accept: { 'image/*': ['.png', '.jpg'] },
                        }}
                      >
                        <Button type="button">{t.Data.Seo.Image.title}</Button>
                      </FileDrop>
                    </div>
                  </div>
                </div>
              ) : (
                <FileDrop
                  disabled={isPendingChangeSeoImage}
                  fileDropConfig={{
                    onDrop: handleChangeFile,
                    accept: { 'image/*': ['.png', '.jpg'] },
                  }}
                  className="flex h-[258px] cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border border-[#D7DDE6] border-dashed p-7 text-center text-gray-900 leading-4 shadow-sm focus:ring-black-base focus:ring-inset"
                >
                  <IconsAtoms.Upload size={24} width={24} className="inline stroke-heading" />
                  <p className="font-bold text-text-darker">{t.Data.Seo.Image.subtitle1}</p>
                  <p className="pb-4 font-bold text-black-base">{t.Data.Seo.Image.subtitle2}</p>
                  <p className="text-text-lighter">{t.Data.Seo.Image.subtitle3}</p>
                </FileDrop>
              )}
            </div>
          </div>

          <div className="relative flex flex-col gap-4">
            <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
              {t.Seo.seoViewer}
            </Label>
            <div className="flex w-full gap-4 rounded-lg bg-gray-100 p-6">
              <div className="flex h-full w-full max-w-[120px] items-center justify-center rounded bg-[#788CAD]">
                {showPage?.ogImageUrl && (
                  <img
                    src={srcWithPreventCache}
                    width={120}
                    height={120}
                    className="h-[120px] w-[120px] min-w-[120px] rounded"
                    alt={seoName || showPage?.seoName || showPage?.name || 'SEO image'}
                  />
                )}
              </div>
              <div className="flex w-full flex-col gap-2.5">
                <p className="!leading-none font-medium text-black-base">{showPage?.url}</p>
                <p className="l!eading-none font-medium text-primary-ultra">
                  {seoName || showPage?.seoName || showPage?.name}
                </p>
                {(showPage?.seoDescription || showPage?.description) && (
                  <p className="!leading-none font-medium text-black-base">
                    {seoDescription || showPage?.seoDescription || showPage?.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </SectionBox.Assembled>

      <div className="flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <p className="font-semibold text-[#4D5258]">{t.labelSave}</p>
        </div>

        <Button
          disabled={isPending}
          isLoading={isPending}
          type="submit"
          className="w-full min-w-[288px]"
        >
          {t.save}
        </Button>
      </div>
    </form>
  )
}
