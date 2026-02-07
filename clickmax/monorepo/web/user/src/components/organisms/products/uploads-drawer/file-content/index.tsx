import { Button, Icons } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import FileDrop from '@/components/molecules/file-drop'
import useRouterHook from '@/hook/use-router'
import {
  useGetOfferUploadsMutation,
  useSignedUrlMutation,
} from '@/services/products/use-products-mutation'
import { useProductQuery } from '@/services/products/use-products-query'
import { SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { openDeleteDeliveryModal, openFileModal } from '@/store/modals/open-modals'
import { formatFileSize } from '@/utils/format-file-size'

export default function FileContent({ handleClose }: { handleClose: () => void; id?: string }) {
  const { t: translations } = useTranslation()
  const t = translations('EditProduct.FilesDrawer', {
    returnObjects: true,
  })

  const { productId } = useRouterHook()

  const { data: showOffer } = useProductQuery({ id: productId })

  const { mutateAsync: getOfferUploads } = useGetOfferUploadsMutation()

  const { mutateAsync: signedUrl } = useSignedUrlMutation()

  const handleChangeFile = async (files: File[]) => {
    const file = files[0]

    if (!file) return

    if (file?.size > 500 * 1024 * 1024) {
      return appToast.error({
        title: t.changeFileTitle,
        description: t.changeFileSubtitle,
      })
    }

    await getOfferUploads(
      { productId, type: 'deliverable', file },
      {
        onSuccess(res) {
          void signedUrl(
            {
              signedUrl: res.signedUrl,
              payload: {
                method: 'PUT',
                body: file,
              },
            },
            {
              onSuccess() {
                void openFileModal({
                  type: file?.type,
                  size: String(file?.size),
                  url: res.url,
                })
              },
              onError: () => {
                appToast.error({
                  title: t.uploadError,
                  description: t.uploadError,
                })
              },
            },
          )
        },
      },
    )

    return
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="relative flex flex-col items-start justify-between">
        <SheetHeader className="pb-10">
          <SheetTitle>{t.File.title}</SheetTitle>
        </SheetHeader>
        <div className="flex w-full flex-col gap-5 py-8">
          <FileDrop
            fileDropConfig={{
              onDrop: (files) => {
                void handleChangeFile(files)
              },
              accept: {
                'image/*': [],
                'video/*': [],
                'application/pdf': [],
                'application/zip': [],
              },
            }}
            className="w-full cursor-pointer gap-8 rounded-2xl bg-[#F8F9FA] py-8"
          >
            <Icons.File width={64} height={64} className="m-auto stroke-black-base" />
            <p className="py-8 text-center font-semibold text-black-base text-sm">
              {t.File.uploadTitle}
            </p>
            <p className="text-center font-medium text-gray-500 text-sm">
              {t.File.uploadDescription}
            </p>
          </FileDrop>

          <div className="flex w-full flex-col gap-5">
            <p className="font-semibold text-black-base text-sm">{t.File.uploads}</p>

            {showOffer?.deliverables &&
              showOffer?.deliverables.length > 0 &&
              showOffer?.deliverables.map((deliverable) => (
                <div
                  key={deliverable.id}
                  className="flex w-full items-start justify-between border-gray-100 border-b-2 pb-[29px]"
                >
                  <div className="flex w-full gap-3">
                    <div className="flex max-h-[70px] min-h-[70px] min-w-[72px] items-center justify-center rounded-lg bg-gray-100">
                      <Icons.File width={24} height={24} />
                    </div>
                    <div className="flex w-full max-w-[340px] flex-col gap-3">
                      <p className="font-medium text-black-base text-sm leading-none">
                        {deliverable.title}
                      </p>
                      <p className="font-medium text-gray-600 text-xs leading-[150%]">
                        {deliverable.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="min-w-max font-medium text-black-base text-xs">
                      {formatFileSize(deliverable.size ?? 0)}
                    </p>
                    |
                    <Icons.Delete
                      className="cursor-pointer"
                      width={16}
                      height={16}
                      onClick={() => void openDeleteDeliveryModal({ id: deliverable.id })}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
      <SheetFooter className="gap-4 sm:flex-col sm:items-center sm:justify-center">
        <Button
          type="button"
          variant="outlined"
          onClick={handleClose}
          className="min-w-[286px] text-black-base"
        >
          {t.close}
        </Button>
      </SheetFooter>
    </div>
  )
}
