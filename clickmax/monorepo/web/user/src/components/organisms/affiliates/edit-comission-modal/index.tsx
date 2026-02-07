import type { GetProjectAffiliations2xxProjectAffiliationsDataItem } from '@clickmax/affiliates-sdk'
import { Button, Input, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { useMultipleUpdateCommissionMutation } from '@/services/affiliates/use-affiliates-mutation'
import { appToast } from '@/shared/ui/toast'
import { formatCurrency } from '@/utils/format-currency'

export const EditCommisionModal = NiceModal.create(
  ({ affiliate }: { affiliate: GetProjectAffiliations2xxProjectAffiliationsDataItem }) => {
    const { t: translations } = useTranslation()
    const t = translations('MyAffiliates.Edit', {
      returnObjects: true,
    })

    const { visible, close } = useSheet()

    const [commissions, setCommissions] =
      useState<
        {
          name: string
          price: number
          affiliationId: string
          commission: number
        }[]
      >()

    const { mutateAsync: multipleUpdateCommission, isPending } =
      useMultipleUpdateCommissionMutation()

    useEffect(() => {
      if (affiliate.offers) {
        const mappedCommissions = affiliate.offers.map(
          ({ affiliationId, affiliateCommission, name, price }) => ({
            name,
            price,
            affiliationId,
            commission: affiliateCommission,
          }),
        )
        setCommissions(mappedCommissions)
      }
    }, [affiliate?.offers])

    const onSubmit = async () => {
      if (commissions) {
        await multipleUpdateCommission(commissions, {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            close()
          },
        })
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Commission />
            </div>
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description>{t.subtitle}</Modal.Description>
            <div className="flex w-full flex-col gap-10">
              {commissions?.map((offer, index) => (
                <div key={offer.affiliationId} className="flex w-full flex-wrap gap-2">
                  <div className="flex w-full items-center justify-between">
                    <p className="font-medium text-black-base text-sm capitalize">{offer.name}</p>
                    <p className="font-semibold text-black-base text-sm">
                      {formatCurrency(offer.price / 100 || 0)}
                    </p>
                  </div>
                  <Input.Pattern
                    value={offer.commission}
                    format="###%"
                    onChange={(event) => {
                      const newCommission = Number(event.target.value.replace('%', '').trim())
                      setCommissions((prevState) =>
                        prevState?.map((item, idx) =>
                          idx === index ? { ...item, commission: newCommission } : item,
                        ),
                      )
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-8 flex justify-between gap-4">
              <Button
                onClick={close}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t.cancel}
              </Button>

              <Button
                size="large"
                className="w-full min-w-[160px] max-w-[160px]"
                disabled={isPending}
                isLoading={isPending}
                onClick={() => void onSubmit()}
              >
                {t.edit}
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
