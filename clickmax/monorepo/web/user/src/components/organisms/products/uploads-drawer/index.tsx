import { Icons } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import DeliveryEmailContent from './delivery-email-content'
import EventContent from './event-content'
import FileContent from './file-content'
import LinksContent from './links-content'
import MembersAreaContent from './members-area-content'

const contents = [
  {
    title: 'file',
    icon: <Icons.File />,
  },
  {
    title: 'links',
    icon: <Icons.File />,
  },
  {
    title: 'membership',
    icon: <Icons.File />,
  },
  {
    title: 'event',
    icon: <Icons.File />,
  },
  {
    title: 'deliveryEmail',
    icon: <Icons.File />,
  },
]
export const UploadsDrawer = NiceModal.create(
  ({
    drawerAction,
    isEdit,
    id,
    linksData,
  }: {
    drawerAction?: string
    isEdit: boolean
    id?: string
    linksData?: { title: string; url: string }[]
  }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('EditProduct.FilesDrawer', {
      returnObjects: true,
    })

    const [selectDrawerAction, setSelectDrawerAction] = useState('initial')

    const handleClose = () => {
      close()
      setSelectDrawerAction('initial')
    }

    useEffect(() => {
      if (drawerAction) {
        setSelectDrawerAction(drawerAction)
      }
    }, [drawerAction])

    const body = {
      initial: (
        <div className="flex flex-col justify-between">
          <SheetHeader className="pb-10">
            <SheetTitle>{t.title}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-wrap gap-[14px]">
            {contents.map((content) => (
              <button
                key={content.title}
                type="button"
                onClick={() => setSelectDrawerAction(content.title)}
                className="flex h-[101px] w-full max-w-[205px] flex-col justify-between rounded-2xl bg-[#F9FAFB] p-[14px]"
              >
                {content.icon}
                <p className="font-medium text-black-base text-xs leading-none tracking-tighter">
                  {t[content.title as keyof typeof t] as string}
                </p>
              </button>
            ))}
          </div>
        </div>
      ),
      file: <FileContent handleClose={handleClose} id={id} />,
      links: (
        <LinksContent handleClose={handleClose} id={id} isEdit={isEdit} linksData={linksData} />
      ),
      membership: <MembersAreaContent handleClose={handleClose} id={id} isEdit={isEdit} />,
      event: <EventContent handleClose={handleClose} id={id} isEdit={isEdit} />,
      deliveryEmail: <DeliveryEmailContent handleClose={handleClose} id={id} isEdit={isEdit} />,
    }

    return (
      <Sheet
        open={visible}
        onOpenChange={() => {
          if (selectDrawerAction === 'initial') {
            handleClose()
          }
        }}
      >
        <SheetContent
          side="right"
          className="flex h-full flex-col justify-between px-6 sm:max-w-[500px]"
        >
          {selectDrawerAction !== 'initial' && !isEdit && (
            <button
              type="button"
              onClick={() => setSelectDrawerAction('initial')}
              className="absolute top-3 cursor-pointer font-semibold text-gray-500 text-xs"
            >
              {'<'} {t.back}
            </button>
          )}
          {body[selectDrawerAction as keyof typeof body]}
        </SheetContent>
      </Sheet>
    )
  },
)
