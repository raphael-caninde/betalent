import { Button, Input, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import { useSheet } from '@/hook/use-sheet'
import LeadSchema from '@/schemas/lead'
import { useUpdateLeadManualMutation } from '@/services/crm/use-crm-mutation'
import { useGetLeadByIdQuery } from '@/services/crm/use-crm-query'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

export const EditContactDrawer = NiceModal.create(({ leadId }: { leadId: string }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Leads.Body.EditContact', {
    returnObjects: true,
  })

  const [terms, setTerms] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LeadSchema.edit),
    mode: 'all',
  })

  const { data: leadData } = useGetLeadByIdQuery(leadId)

  const { mutateAsync: editLead } = useUpdateLeadManualMutation()

  useEffect(() => {
    if (!leadId) {
      setTerms(false)
    }
  }, [leadId])

  useEffect(() => {
    setValue('name', leadData?.name)
    setValue('email', leadData?.email)
    setValue('telephone', leadData?.telephone)
  }, [leadData])

  const handleClose = () => {
    close()
    setTerms(false)
  }

  const onSubmit = handleSubmit(async (data) => {
    const newData = {
      ...data,
      id: leadId,
    }

    await editLead(newData, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        handleClose()
      },
    })
  })

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="right" className="flex h-full flex-col sm:max-w-[490px]">
        <SheetHeader>
          <SheetTitle>{t.title}</SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex h-full flex-col">
          <div className="mt-10 flex h-full flex-col gap-8">
            <div className="flex flex-col gap-4">
              <Label htmlFor="name" className="font-medium">
                {t.name}
              </Label>
              <Input.Field
                {...register('name')}
                id="name"
                placeholder={t.name}
                error={'name' in errors}
              />
            </div>
            <div className="flex flex-col gap-4">
              <Label htmlFor="email" className="font-medium">
                {t.email}
              </Label>
              <Input.Field
                {...register('email')}
                id="email"
                placeholder={t.email}
                error={'email' in errors}
              />
            </div>
            <div className="flex flex-col gap-4">
              <Label htmlFor="telephone">{t.telephone}</Label>
              <Input.Field
                error={'telephone' in errors}
                placeholder={t.telephone}
                size="medium"
                {...register('telephone')}
              />
            </div>
            <div className="flex w-full items-center gap-4">
              <Checkbox
                checkboxClass="min-w-[24px]"
                label={<p className="font-medium text-black-base text-xs">{t.check}</p>}
                checked={terms}
                onCheckedChange={(checked) => {
                  setTerms(checked as boolean)
                }}
              />
            </div>
          </div>
          <div className="mt-auto flex w-full flex-col items-center gap-4">
            <Button type="submit" variant="solid" size="large" disabled={!terms}>
              {t.edit}
            </Button>
            <button
              type="button"
              className="font-manrope text-[13px] text-primary-800"
              onClick={handleClose}
            >
              {t.cancel}
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
})
