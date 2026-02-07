import { Button, TextArea } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useCreateProjectAffiliationMutation } from '@/services/affiliates/use-affiliates-mutation'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

export const RequestMembershipDrawer = NiceModal.create(
  ({ id, name }: { id: string; name: string }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('Marketplace.Body.RequestMembership', {
      returnObjects: true,
    })

    const [requestMessage, setRequestMessage] = useState('')

    const { mutateAsync: createProjectAffiliation, isPending } =
      useCreateProjectAffiliationMutation()

    const onSubmit = async () => {
      await createProjectAffiliation(
        {
          projectId: id,
          requestMessage,
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            close()
          },
          onError(error) {
            if (
              error.message?.includes('Affiliation request') ||
              error.message.includes('Pending/approved')
            ) {
              appToast.error({
                title: t.Toast.title,
                description: t.requestAlreadyExists,
              })
            }
            close()
          },
        },
      )
    }

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent
          side="right"
          className="flex h-full flex-col items-center justify-between sm:max-w-[470px]"
        >
          <div className="flex w-full flex-col gap-10">
            <SheetHeader className="gap-2">
              <p className="font-semibold text-[9px] text-black-base">{t.title}</p>
              <SheetTitle>{name}</SheetTitle>
            </SheetHeader>

            <hr />

            <div className="flex w-full flex-col gap-14">
              <div className="flex w-full flex-col gap-4">
                <p>{t.label}</p>
                <p className="font-medium text-gray-700 text-sm">{t.description}</p>
              </div>

              <TextArea
                placeholder={t.fieldPlaceholder}
                maxLength={160}
                onValueChange={(value) => setRequestMessage(value)}
              />
            </div>
          </div>
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={() => void onSubmit()}
              disabled={!requestMessage || isPending}
              isLoading={isPending}
              className="flex min-w-[286px] items-center justify-center px-6 py-4"
            >
              {t.request}
            </Button>
            <Button onClick={close} type="button" variant="outlined" className="ring-0">
              {t.cancel}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
