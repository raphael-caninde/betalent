import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useGetLeadByIdQuery } from '@/services/crm/use-crm-query'

export const DeleteLeadModal = NiceModal.create(({ leadIds }: { leadIds: string[] }) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Leads.DeleteContact', {
    returnObjects: true,
  })

  const leadId = leadIds.length === 1 ? `${leadIds[0]}` : ''

  const { data: leadData } = useGetLeadByIdQuery(leadId)

  const handleClose = () => close()

  const handleDeleteContacts = async () => {
    // await deleteLeads(
    //   {
    //     leadIds: [...leadIds],
    //   },
    //   {
    //     onSuccess: () => {
    //       appToast.success({
    //         title: t.Toast.title,
    //         description: t.Toast.description,
    //       })
    //       for (const id of leadIds) {
    //         leadsControllersActions.remove(id)
    //       }
    //       handleClose()
    //     },
    //     onError: () => {
    //       appToast.error({
    //         title: 'error',
    //         description: errorMessages.Codes.FORBIDDEN_DELETE,
    //       })
    //     },
    //   },
    // )
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="!items-start w-full max-w-[488px]">
          <Modal.Title>{t.title}</Modal.Title>
          <div className="mt-4 h-[1px] w-full bg-[#edefef]" />
          <div className="flex flex-col gap-[30px]">
            <p className="mt-[30px]">
              {t.description}{' '}
              {leadIds.length === 1 && leadData ? (
                <>
                  o contato <strong>{leadData.name}</strong> ({leadData.email})
                </>
              ) : (
                `${leadIds.length} ${t.contacts}`
              )}{' '}
              ?
            </p>
            <div className="alert-gradient-border flex items-center gap-4 rounded-2xl border p-4">
              <Icons.Alert
                width={32}
                height={32}
                className="min-h-7 min-w-7 fill-white stroke-[#FEA400]"
              />
              <p className="text-sm">{t.alert}</p>
            </div>
            <div className="flex w-full justify-end gap-4">
              <Button variant="ghost" className="px-4" onClick={handleClose}>
                {t.cancel}
              </Button>
              <Button
                variant="ghost"
                className="border-none bg-[#FF0052] px-6 text-white"
                onClick={handleDeleteContacts}
              >
                {t.apply}
              </Button>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
