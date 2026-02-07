import { Button, Label, SectionBox, Skeleton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import TextArea from '@/components/atoms/text-area'
import DomainSchema from '@/schemas/domain'
import { useEditDomainMutation } from '@/services/domains/use-domain-mutation'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import { appToast } from '@/shared/ui/toast'

export const Route = createFileRoute(
  '/_auth/$org/creator/domains/_domain-layout/$domainId/scripts/',
)({
  component: Scripts,
})

function Scripts() {
  const { t: translations } = useTranslation()
  const t = translations('DomainSetting.Scripts', { returnObjects: true })
  const t3 = translations('SchemaErrors', { returnObjects: true })

  const { domainId } = Route.useParams()

  const {
    data: showDomainData,
    isSuccess,
    isPending: isPendingQuery,
  } = useShowDomainQuery({ domainId })
  const { mutateAsync: editDomain, isPending } = useEditDomainMutation()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DomainSchema.updateScripts),
    mode: 'all',
  })

  useEffect(() => {
    if (showDomainData) {
      setValue('scripts', showDomainData?.options?.scripts)
      setValue('scriptsHead', showDomainData?.options?.scriptsHead)
    }
  }, [isSuccess])

  const onSubmit = handleSubmit(async (data) => {
    const options = {
      ...showDomainData?.options,
      scripts: data.scripts,
      scriptsHead: data.scriptsHead,
    }

    await editDomain(
      {
        domainId,
        options,
        projectId: showDomainData?.projectId,
        pageId: showDomainData?.pageId,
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

  if (isPendingQuery) {
    return (
      <SectionBox.Assembled title={t.Data.title} subtitle={t.Data.description}>
        <div className="flex w-full flex-col items-end gap-[24px]">
          <Skeleton className="h-[130px] w-full rounded-2xl" />
          <Skeleton className="h-[130px] w-full rounded-2xl" />
        </div>
      </SectionBox.Assembled>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(e)
      }}
      className="flex flex-col items-end gap-10"
    >
      <SectionBox.Assembled title={t.Data.title} subtitle={t.Data.description}>
        <div className="flex w-full flex-col items-end gap-[24px]">
          <div className="flex w-full flex-col gap-4">
            <Label htmlFor="scriptsHead">{t.Data.scriptsHead}</Label>
            <TextArea
              {...register('scriptsHead')}
              onChange={(e) => {
                setValue('scriptsHead', e.target.value)
              }}
              defaultValue={showDomainData?.options?.scriptsHead}
              error={errors.scriptsHead && t3[errors.scriptsHead?.message as keyof typeof t3]}
              className="rounded-2xl"
              id="scriptsHead"
            />
          </div>
          <div className="flex w-full flex-col gap-4">
            <Label htmlFor="scripts">{t.Data.script}</Label>
            <TextArea
              {...register('scripts')}
              onChange={(e) => {
                setValue('scripts', e.target.value)
              }}
              defaultValue={showDomainData?.options?.scripts}
              error={errors.scripts && t3[errors.scripts?.message as keyof typeof t3]}
              className="rounded-2xl"
              id="scripts"
            />
          </div>
        </div>
      </SectionBox.Assembled>
      <Button
        type="submit"
        disabled={isPending}
        isLoading={isPending}
        className="flex h-12 min-w-[288px] justify-center font-semibold text-sm"
      >
        {t.create}
      </Button>
    </form>
  )
}
