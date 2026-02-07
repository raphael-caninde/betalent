import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { z } from 'zod'
import { getDomainByNameOrFallback } from '@/entities/domain/model/use-cases/get-domain-by-name'
import { useListDomainsQuery } from '@/entities/domain/model/use-list-domain-query'
import { DomainSelect } from '@/entities/domain/ui/domain-select'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import type { Page } from '@/entities/page/model/page-contracts'
import { useCreatePageMutation } from '@/entities/page/model/use-create-page-mutation'
import { TemplateForm } from '@/entities/page/ui/template-form'
import { createPageSchema } from '../model/create-page-schema.js'

interface SelectPageFormProps {
  template: Page | undefined | null
  close: () => void
  onBack: () => void
  onCreate: (page: Page) => void
  isLoading?: boolean
}

type Form = z.infer<typeof createPageSchema>
const formId = 'create-page-form'

export function SelectPageForm({
  template,
  close,
  onBack,
  onCreate,
  isLoading,
}: SelectPageFormProps) {
  const { t } = useTranslation()
  const { data: funnel } = useFunnelQuery()
  const { data: domains } = useListDomainsQuery({
    projectSlug: funnel!.projectSlug,
  })
  const originalDomainId =
    template && 'domainName' in template
      ? getDomainByNameOrFallback(domains || [], template.domainName || '')?.id || ''
      : ''
  const { mutateAsync: createPage, isPending } = useCreatePageMutation()
  const {
    watch,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(createPageSchema),
    values: {
      name: template?.name || '',
      slug: template && 'slug' in template ? template.slug : '',
      description: template?.description || '',
      domainId: originalDomainId,
      originalSlug: template && 'slug' in template ? template.slug : '',
      type: template && 'type' in template ? template.type : '',
      originalDomainId,
    },
  })
  const domainId = watch('domainId')
  const onSubmit = handleSubmit(async (data) => {
    const page = await createPage({
      ...data,
      projectSlug: funnel!.projectSlug,
      templateId: template?.id,
      funnelId: funnel!.id,
    })
    onCreate(page)
  })

  return (
    <TemplateForm
      isLoading={isPending || !!isLoading}
      close={close}
      onBack={onBack}
      onSubmit={onSubmit}
      control={control}
      formId={formId}
      setValue={setValue}
      template={template}
      submitText={t('templateForm.create')}
      domainSelect={
        <DomainSelect
          domains={domains || []}
          onChange={(id) => setValue('domainId', id)}
          selected={domainId}
          hasError={!!errors.domainId}
        />
      }
    />
  )
}
