import { Badge, Button, Input, Label, SectionBox } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowUpRight } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import {
  useCreateSignatureMutation,
  useDeleteSenderSignatureMutation,
} from '@/services/hermes/use-hermes-mutation'
import {
  useGetSenderSignatureQuery,
  useListPostmarkDomainsQuery,
} from '@/services/hermes/use-hermes-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export const Route = createFileRoute('/_auth/$org/settings/triggers/edit/email/$emailId')({
  component: EditSenderEmail,
})

function EditSenderEmail() {
  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('Triggers.Tabs.Email.EditSenderEmail', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const { emailId } = Route.useParams()

  const { data: domains, isLoading: domainsLoading } = useListPostmarkDomainsQuery({
    page: 1,
    perPage: 999,
    postmarkVerified: true,
  })
  const { data: senderSignature } = useGetSenderSignatureQuery(emailId)
  const { mutateAsync: deleteSignature, isPending: isDeletePending } =
    useDeleteSenderSignatureMutation()
  const { mutateAsync: createSignature, isPending: isCreatePending } = useCreateSignatureMutation()

  const schema = z.object({
    name: z.string().nonempty('Campo obrigatório'),
    email: z
      .string()
      .nonempty('Campo obrigatório')
      .regex(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/,
        'Insira apenas a parte antes do @ (sem domínio)',
      ),
  })

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'all',
    values: {
      name: senderSignature?.name || '',
      email: senderSignature?.emailAddress.split('@')[0] || '',
    },
  })

  const statusMap = () => ({
    connected: <Badge colorScheme="green">{t.connected}</Badge>,
    pending: <Badge colorScheme="yellow">{t.pending}</Badge>,
  })

  const onSubmit = handleSubmit(async (payload) => {
    const matchedDomain = domains?.data?.find(
      (domain) => domain.domainName === senderSignature?.domain,
    )

    await deleteSignature(emailId, {
      async onSuccess() {
        await createSignature(
          {
            domainId: matchedDomain?.id || '',
            name: payload.name,
            fromEmail: `${payload.email}@${senderSignature?.domain}`,
          },
          {
            onSuccess() {
              appToast.success({
                title: t.successTitle,
                description: t.successDescription,
              })
              void navigate({
                to: `/${orgSlug}/settings/triggers/email/`,
              })
            },
          },
        )
      },
    })
  })

  const breadcrumb = [
    {
      icon: <Icons.SendPaperPlane className="size-4" />,
      label: '',
      link: `/${orgSlug}/settings/triggers/email`,
    },
    {
      label: t.title,
      link: `/${orgSlug}/settings/triggers/edit/email/${emailId}`,
    },
  ]

  const isSaveButtonDisabled =
    !!errors.name ||
    !watch('name') ||
    !!errors.email ||
    !watch('email') ||
    isDeletePending ||
    isCreatePending ||
    domainsLoading

  return (
    <LayoutContainer title={t.title} breadcrumb={breadcrumb}>
      <div
        className="flex w-full items-center justify-center rounded-2xl p-6 mix-blend-plus-darker"
        style={{
          background:
            'radial-gradient(67.98% 181.67% at 51.89% 204.48%, rgba(254,255,228,0.24) 0%, rgba(212,255,0,0) 100%), #EFF1F2',
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void onSubmit(e)
          }}
          className="flex w-full flex-col items-end justify-center gap-[34px]"
        >
          <SectionBox.Assembled title={t.sectionBoxTitle} subtitle={t.sectionBoxDescription}>
            <div className="flex min-w-full flex-col items-end gap-6">
              <div className="flex w-full flex-col gap-2">
                <Label
                  htmlFor="name"
                  className="font-inter font-semibold text-[#565C61] text-base leading-[150%]"
                >
                  {t.nameLabel}
                </Label>
                <Input.Field
                  {...register('name')}
                  id="name"
                  placeholder={t.namePlaceholder}
                  error={'name' in errors}
                />
                <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                  {t.nameDescription}
                </p>
              </div>

              <div className="relative flex w-full flex-col gap-2">
                <Label
                  htmlFor="email"
                  className="font-inter font-semibold text-[#565C61] text-base leading-[150%]"
                >
                  {t.emailLabel}
                </Label>
                <Input.Field
                  {...register('email')}
                  id="email"
                  placeholder={t.emailPlaceholder}
                  error={'email' in errors}
                />
                <p className="absolute top-12 right-6 font-inter font-normal text-base text-neutral-900 leading-[150%]">
                  @{senderSignature?.domain}
                </p>
                <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                  {t.emailDescription}
                </p>
              </div>

              <div className="relative flex w-full flex-col gap-2">
                <Input.Field
                  placeholder={t.domain}
                  disabled
                  className="placeholder:font-bold placeholder:font-inter placeholder:text-[#989EA4] placeholder:text-base placeholder:leading-[150%]"
                />
                <p className="absolute top-4 left-[208px] font-inter font-normal text-base text-neutral-900 leading-[150%]">
                  {senderSignature?.domain}
                </p>
              </div>

              <div className="relative flex w-full flex-col gap-2">
                <Input.Field
                  placeholder={t.status}
                  disabled
                  className="placeholder:font-bold placeholder:font-inter placeholder:text-[#989EA4] placeholder:text-base placeholder:leading-[150%]"
                />
                <p className="absolute top-4 left-[208px] font-inter font-normal text-base text-neutral-900 leading-[150%]">
                  {senderSignature?.confirmed ? statusMap().connected : statusMap().pending}
                </p>
              </div>

              <div className="relative flex w-full flex-col gap-2">
                <Input.Field
                  placeholder={t.origin}
                  disabled
                  className="placeholder:font-bold placeholder:font-inter placeholder:text-[#989EA4] placeholder:text-base placeholder:leading-[150%]"
                />
                <p className="absolute top-4 left-[208px] font-inter font-normal text-base text-neutral-900 leading-[150%]">
                  Postmark
                </p>
              </div>
            </div>
          </SectionBox.Assembled>

          <div className="flex items-center justify-center gap-[10px]">
            <Button
              type="button"
              variant="outlined"
              className="flex max-h-11 font-normal"
              onClick={() =>
                void navigate({
                  to: `/${orgSlug}/settings/triggers/email/`,
                })
              }
            >
              {t.cancel}
            </Button>
            <Button
              type="submit"
              variant="solid"
              disabled={isSaveButtonDisabled}
              className="flex max-h-11 items-center justify-center gap-4 font-normal"
            >
              {t.save}
              <div
                className={cn(
                  'rounded-full border border-white/10 p-2 shadow-box-shadow',
                  isSaveButtonDisabled ? 'bg-gray-900' : 'bg-neutral-900',
                )}
              >
                <ArrowUpRight
                  weight="bold"
                  size={16}
                  className={cn(isSaveButtonDisabled ? 'text-gray-400' : 'text-[#d4ff00]')}
                />
              </div>
            </Button>
          </div>
        </form>
      </div>
    </LayoutContainer>
  )
}
