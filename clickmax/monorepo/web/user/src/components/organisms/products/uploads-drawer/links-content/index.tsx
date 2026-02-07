import { Button, Icons, Input, Label } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import {
  useCreateDeliverableMutation,
  useUpdateDeliverableMutation,
} from '@/services/products/use-products-mutation'
import { SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

export default function LinksContent({
  handleClose,
  id,
  isEdit,
  linksData,
}: {
  handleClose: () => void
  id?: string
  isEdit?: boolean
  linksData?: { title: string; url: string }[]
}) {
  const { t: translations } = useTranslation()
  const t = translations('EditProduct.FilesDrawer', {
    returnObjects: true,
  })

  const { productId } = useRouterHook()

  const { mutateAsync: updateDeliverable } = useUpdateDeliverableMutation()
  const { mutateAsync: createDeliverable, isPending: isPendingCreateDeliverable } =
    useCreateDeliverableMutation()

  const [links, setLinks] = useState<{ title: string; url: string }[]>(() =>
    linksData?.length ? linksData : [{ title: '', url: '' }],
  )
  const [disableAddLink, setDisableAddLink] = useState(true)

  useEffect(() => {
    if (links.length > 0) {
      const lastItem = links[links.length - 1]
      setDisableAddLink(!lastItem || lastItem.title === '' || lastItem.url === '')
    }
  }, [links])

  useEffect(() => {
    if (linksData) {
      setLinks(linksData)
    }
  }, [linksData])

  const handleAddLink = () => {
    setLinks((prevState) => [...prevState, { title: '', url: '' }])
  }

  const handleRemoveLink = (index: number) => {
    setLinks((prevState) => prevState.filter((_, idx) => idx !== index))
  }

  const onSubmit = async () => {
    const validLinks = links.filter((link) => link.title.trim() !== '' && link.url.trim() !== '')

    if (isEdit && id) {
      await updateDeliverable(
        {
          id,
          updateDeliverableBody: {
            offerId: productId,
            category: 'link',
            links: validLinks,
          },
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.ToastUpload.title,
              description: t.ToastUpload.description,
            })
            handleClose()
          },
        },
      )
      return
    }

    await createDeliverable(
      {
        createDeliverableBody: {
          offerId: productId,
          category: 'link',
          links: validLinks,
        },
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.ToastUpload.title,
            description: t.ToastUpload.description,
          })
          handleClose()
        },
      },
    )
  }

  const disableSubmit = isPendingCreateDeliverable || links[0]?.title === '' || links[0]?.url === ''

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit()
      }}
      className="flex h-full flex-col justify-between"
    >
      <div className="relative flex flex-col justify-between">
        <SheetHeader className="pb-10">
          <SheetTitle>{t.Links.title}</SheetTitle>
        </SheetHeader>
        <div className="flex w-full flex-wrap justify-between gap-5">
          {links.map((link, index) => (
            <div key={index} className="flex w-full items-end justify-between gap-2">
              <div className="flex w-full flex-col gap-4">
                <Label className="font-medium text-black-base text-sm">{t.Links.titleLabel}</Label>
                <Input.Field
                  type="text"
                  placeholder={t.Links.titlePlaceholder}
                  value={link.title}
                  onChange={(event) => {
                    setLinks((prevState) =>
                      prevState.map((item, idx) =>
                        idx === index ? { ...item, title: event.target.value } : item,
                      ),
                    )
                  }}
                />
              </div>
              <div className="flex w-full flex-col gap-4">
                <Label className="font-medium text-black-base text-sm">{t.Links.urlLabel}</Label>
                <Input.Field
                  type="url"
                  placeholder={t.Links.urlPlaceholder}
                  value={link.url}
                  onChange={(event) => {
                    setLinks((prevState) =>
                      prevState.map((item, idx) =>
                        idx === index ? { ...item, url: event.target.value } : item,
                      ),
                    )
                  }}
                />
              </div>
              <div className="min-w-[24px]">
                {index !== 0 && (
                  <Icons.Delete
                    width={24}
                    height={24}
                    onClick={() => handleRemoveLink(index)}
                    className="mb-3 cursor-pointer"
                  />
                )}
              </div>
            </div>
          ))}
          <div className="flex w-full items-center justify-center rounded-2xl bg-[#F8F9FA] py-4">
            <Button
              type="button"
              variant="outlined"
              disabled={disableAddLink}
              onClick={handleAddLink}
              className="min-w-[166px]"
            >
              {t.Links.addedLink}
            </Button>
          </div>
        </div>
      </div>
      <SheetFooter className="gap-4 sm:flex-col sm:items-center sm:justify-center">
        <Button
          type="submit"
          className="min-w-[286px] px-6 py-4"
          disabled={disableSubmit}
          isLoading={isPendingCreateDeliverable}
        >
          {t.save}
        </Button>

        <Button
          type="button"
          variant="outlined"
          onClick={handleClose}
          className="min-w-[286px] text-primary-800 ring-0"
        >
          {t.close}
        </Button>
      </SheetFooter>
    </form>
  )
}
