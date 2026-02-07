import { Button, Label, SectionBox, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import DomainSchema from '@/schemas/domain'
import { useEditDomainMutation } from '@/services/domains/use-domain-mutation'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import { appToast } from '@/shared/ui/toast'

export const Route = createFileRoute('/_auth/$org/creator/domains/_domain-layout/$domainId/terms/')(
  {
    component: Terms,
  },
)

function Terms() {
  const { t: translations } = useTranslation()
  const t = translations('DomainSetting.Terms', { returnObjects: true })

  const { domainId } = Route.useParams()

  const { data: showDomainData } = useShowDomainQuery({ domainId })
  const { mutateAsync: editDomain, isPending } = useEditDomainMutation()

  const {
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DomainSchema.updateTerms),
    mode: 'all',
    values: showDomainData?.options,
  })

  const onSubmit = handleSubmit(async (data) => {
    const options = { ...showDomainData?.options, ...data }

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

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(e)
      }}
      className="flex flex-col items-end gap-10"
    >
      <SectionBox.Assembled title={t.Data.title} subtitle={t.Data.description}>
        <div className="flex w-full flex-col gap-8">
          <div className="w-full">
            <Label htmlFor="cookies">{t.Data.cloakerLabel}</Label>
            <TextArea
              size="medium"
              id="cookies"
              error={errors.cookies?.message as boolean | undefined}
              className="mt-2 shadow-box-shadow"
              defaultValue={showDomainData?.options?.cookies}
              onValueChange={(value) => {
                setValue('cookies', value)
              }}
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
        {t.Data.save}
      </Button>
    </form>
  )
}
