import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import Icons from '@/components/atoms/icons'
import useLocale from '@/hook/use-locale'
import { useSheet } from '@/hook/use-sheet'
import {
  useDomainCreateMutation,
  useGetEntriDataMutation,
  useResellerClubSubdomainMutation,
} from '@/services/domains/use-domain-mutation'
import { appToast } from '@/shared/ui/toast'

interface OnEntriCloseDetail {
  success: boolean
  domain: string
}

interface DnsRecord {
  type: string
  host: string
  value: string
  ttl: number
  ssl: boolean
  applicationUrl: string
}

interface EntriDataProps {
  data: {
    token: string
    applicationId: string
    dnsRecords: DnsRecord[]
    userId: string
  }
}

export const ExistingDomainModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { locale } = useLocale()

  const { t: translations } = useTranslation()
  const t = translations('Triggers.Tabs.Email.Modals.ExistingDomainModal', { returnObjects: true })
  const t2 = translations('CreateDomain.Body', { returnObjects: true })

  const [domainName, setDomainName] = useState('')

  const { mutateAsync: createDomain, isPending: isPendingDomainCreate } = useDomainCreateMutation()
  const { mutateAsync: resellerClubSubdomain, isPending: isPendingResellerClubSubdomain } =
    useResellerClubSubdomainMutation()
  const { mutateAsync: getEntriData, isPending: isPendingGetEntriData } = useGetEntriDataMutation()

  const schema = z.object({
    domain: z
      .string()
      .nonempty('Campo obrigatório')
      .regex(/^(?!:\/\/)([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}$/, 'Insira um domínio válido'),
  })

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'all',
  })

  const handleClose = () => {
    close()
    reset()
  }

  const onSubmit = handleSubmit(async (payload) => {
    setDomainName(payload.domain)

    await resellerClubSubdomain(
      {
        name: payload.domain,
      },
      {
        onSuccess() {
          void getEntriData(
            {
              subdomain: payload.domain,
            },
            {
              onSuccess(data: EntriDataProps) {
                window.entri.showEntri({
                  ...data.data,
                  locale: locale.slice(0, 2),
                  prefilledDomain: payload.domain,
                  ...(payload.domain ? { defaultSubdomain: payload.domain } : {}),
                })

                handleClose()
              },
            },
          )
        },
      },
    )
  })

  useEffect(() => {
    function handleOnEntriClose(event: CustomEvent<OnEntriCloseDetail>) {
      if (event.detail.success) {
        void createDomain({
          name: event.detail.domain,
        })
        appToast.success({
          title: t2.Toast.title,
          description: t2.Toast.description,
        })
        return
      }
    }

    if (window && domainName) {
      window.addEventListener('onEntriClose', handleOnEntriClose as EventListener, false)
    }

    return () => {
      if (window) {
        window.removeEventListener('onEntriClose', handleOnEntriClose as EventListener, false)
      }
    }
  }, [domainName])

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="flex w-full max-w-[640px] p-10">
          <div className="mb-4 flex w-full flex-row-reverse">
            <Icons.Close
              width={24}
              height={24}
              className="min-h-6 min-w-6 cursor-pointer stroke-[#989EA3]"
              onClick={close}
            />
          </div>

          <Modal.Title className="-tracking-[0.16px] mb-6 w-full text-start font-bold font-plus-jakarta-sans text-[32px] text-neutral-900 leading-[120%]">
            {t.title}
          </Modal.Title>

          <hr className="mb-[30px] h-[1px] w-full border-neutral-200 border-b" />

          <form onSubmit={onSubmit} className="flex h-full min-w-full flex-col">
            <div className="mb-[30px] flex flex-col gap-2">
              <Label
                htmlFor="domain"
                className="font-inter font-semibold text-[#565C61] text-base leading-[150%]"
              >
                {t.domainLabel}
              </Label>
              <Input.Field
                {...register('domain')}
                id="domain"
                placeholder={t.domainPlaceholder}
                error={'domain' in errors}
              />
            </div>
            <div className="flex w-full items-center justify-end gap-4">
              <Button
                type="button"
                variant="outlined"
                className="font-manrope text-[13px] text-black-base"
                onClick={handleClose}
              >
                {t.cancel}
              </Button>
              <Button
                type="submit"
                variant="solid"
                disabled={
                  !!errors.domain ||
                  !watch('domain') ||
                  isPendingDomainCreate ||
                  isPendingResellerClubSubdomain ||
                  isPendingGetEntriData
                }
                className="font-manrope text-[13px]"
              >
                {t.add}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
