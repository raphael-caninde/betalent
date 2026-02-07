import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { z } from 'zod'
import { getDomainByNameOrFallback } from '@/entities/domain/model/use-cases/get-domain-by-name'
import { useListDomainsQuery } from '@/entities/domain/model/use-list-domain-query'
import { DomainSelect } from '@/entities/domain/ui/domain-select'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import type { Page } from '@/entities/page/model/page-contracts'
import { useGetPageDetailsQuery } from '@/entities/page/model/use-get-page-details-query'
import { useReplacePageMutation } from '@/entities/page/model/use-replace-page-mutation'
import { TemplateForm } from '@/entities/page/ui/template-form'
import { Spinner } from '@/shared/ui/spinner'
import { replacePageSchema } from '../model/replace-page-schema.js'

interface ReplacePageFormProps {
  pageId: string
  template: Page
  onBack: () => void
  close: () => void
  onReplace: (page: Page) => void
}

type Form = z.infer<typeof replacePageSchema>
const formId = 'create-page-form'

export function ReplacePageForm({
  pageId,
  template,
  onBack,
  close,
  onReplace,
}: ReplacePageFormProps) {
  const { t } = useTranslation()
  const { data: funnel } = useFunnelQuery()
  const { data: currentPage } = useGetPageDetailsQuery(pageId)
  const { data: domains } = useListDomainsQuery({
    projectSlug: funnel!.projectSlug,
  })
  const { mutateAsync: replacePage, isPending } = useReplacePageMutation()
  const originalDomainId =
    getDomainByNameOrFallback(domains || [], currentPage?.domainName || '')?.id || ''
  const {
    watch,
    setValue,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(replacePageSchema),
    values: {
      name: currentPage?.name || '',
      slug: currentPage?.slug || '',
      description: currentPage?.description || '',
      domainId: originalDomainId,
      originalSlug: currentPage?.slug || '',
      type: currentPage?.type || '',
      originalDomainId,
    },
  })
  const domainId = watch('domainId')
  const onSubmit = handleSubmit(async (data) => {
    const page = await replacePage({
      ...data,
      projectSlug: funnel!.projectSlug,
      pageSlug: currentPage!.slug,
      templateId: template.id,
      pageId: currentPage!.id,
    })
    onReplace(page)
  })

  if (!currentPage)
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner />
      </div>
    )

  return (
    <TemplateForm
      submitText={t('templateForm.replace')}
      isLoading={isPending}
      control={control}
      setValue={setValue}
      onSubmit={onSubmit}
      domainSelect={
        <DomainSelect
          domains={domains || []}
          onChange={(id) => setValue('domainId', id)}
          selected={domainId}
          hasError={!!errors.domainId}
        />
      }
      formId={formId}
      template={template}
      close={close}
      onBack={onBack}
    />
  )
}
