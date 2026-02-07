import { Button, Icons, Label, SectionBox, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import PageSchema from '@/schemas/page'
import { useEditPageMutation } from '@/services/pages/use-pages-mutation'
import { useShowPageQuery } from '@/services/pages/use-pages-query'
import { appToast } from '@/shared/ui/toast'

export const Route = createFileRoute(
  '/_auth/$org/creator/pages/_page-layout/$pageSlug/edit-page/script/',
)({
  component: Script,
})

function Script() {
  const { t: translations } = useTranslation()
  const t = translations('PagesProperties', { returnObjects: true })

  const { projectSlug, pageSlug } = useRouterHook()

  const { mutateAsync: editPage, isPending } = useEditPageMutation()

  const { data: show } = useShowPageQuery({
    projectSlug,
    pageSlug,
  })

  const { handleSubmit, register, setValue } = useForm({
    resolver: zodResolver(PageSchema.editScript),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (payload) => {
    await editPage(
      {
        projectSlug,
        pageSlug,
        domainId: show?.domainId,
        name: show?.name,
        seoName: show?.seoName,
        description: show?.description,
        seoDescription: show?.seoDescription,
        type: show?.type,
        script: show?.script,
        body: show?.body,
        slug: show?.slug,
        configs: show?.configs
          ? {
              ...show.configs,
              scriptHead: payload.scriptHead,
              scriptPixel: payload.scriptPixel,
              scriptGTM: payload.scriptGTM,
            }
          : {
              scriptHead: payload.scriptHead,
              scriptPixel: payload.scriptPixel,
              scriptGTM: payload.scriptGTM,
            },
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
    if (show) {
      setValue('name', show.name)
      setValue('description', show.description)
      setValue('slug', show.slug)
      setValue('domainId', show.domainId)
      setValue('type', show.type)
      setValue('seoName', show.seoName)
      setValue('seoDescription', show.seoDescription)
      setValue('script', show?.script || '')
      setValue('scriptHead', show.configs?.scriptHead)
      setValue('scriptPixel', show.configs?.scriptPixel)
      setValue('scriptGTM', show.configs?.scriptGTM)
    }
  }, [show])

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

      <SectionBox.Assembled title={t.Script.title} subtitle={t.Script.desc}>
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="scriptHead"
            >
              {t.Script.labelScriptHead}
            </Label>
            <TextArea
              id="scriptHead"
              {...register('scriptHead')}
              placeholder={t.Script.placeholder}
            />
          </div>
          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="script"
            >
              {t.Script.labelScriptBody}
            </Label>
            <TextArea id="script" {...register('script')} placeholder={t.Script.placeholder} />
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={t.Script.title2} subtitle={t.Script.desc2}>
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="scriptPixel"
            >
              {t.Script.labelScriptFacebookPixel}
            </Label>
            <TextArea
              id="scriptPixel"
              {...register('scriptPixel')}
              placeholder={t.Script.placeholder}
            />
          </div>
          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="scriptGTM"
            >
              {t.Script.labelScriptGTM}
            </Label>
            <TextArea
              id="scriptGTM"
              {...register('scriptGTM')}
              placeholder={t.Script.placeholder}
            />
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
