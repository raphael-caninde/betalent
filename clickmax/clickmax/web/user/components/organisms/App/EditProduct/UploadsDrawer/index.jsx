'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { useEffect, useState } from 'react'
import { drawerActions } from '@/store/ducks/drawer'
import FileContent from './FileContent'
import MembersAreaContent from './MembersAreaContent'
/* import EventContent from './EventContent'
import DeliveryEmailContent from './DeliveryEmailContent'
import MembersAreaIntern from './MembersAreaIntern' */

import LinksContent from './LinksContent'

import { Icons } from '@clickmax/ui'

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
  }
  /*   {
    title: 'membersAreaIntern',
    icon: <Icons.File />,
  }, */
  /*  {
    title: 'event',
    icon: <Icons.File />,
  }, */
/*   {
    title: 'deliveryEmail',
    icon: <Icons.File />,
  } */
]

export default function UploadsDrawer () {
  const t = useTranslations('EditProduct.FilesDrawer')

  const {
    drawer: { id, info },
  } = useSnapshot(globalStore)

  const [selectDrawerAction, setSelectDrawerAction] = useState('initial')

  const handleClose = () => {
    drawerActions.close()
    setSelectDrawerAction('initial')
  }

  useEffect(() => {
    if (info?.drawerAction) {
      setSelectDrawerAction(info?.drawerAction)
    }
  }, [info?.drawerAction])

  const body = {
    initial: (
      <div className="flex flex-col justify-between">
        <SheetHeader className="pb-10">
          <SheetTitle>{t('title')}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-wrap gap-[14px]">
          {
            contents.map(content => (
              <button
                key={content.title}
                type="button"
                onClick={() => setSelectDrawerAction(content.title)}
                className='w-full max-w-[205px] h-[101px] p-[14px] flex flex-col justify-between bg-[#F9FAFB] rounded-2xl'
              >
                {content.icon}
                <p className='text-xs font-medium text-black-base tracking-tighter leading-none'>{t(content.title)}</p>
              </button>
            ))
          }
        </div>
      </div>
    ),
    file: <FileContent handleClose={handleClose} />,
    links: <LinksContent handleClose={handleClose} />,
    membership: <MembersAreaContent handleClose={handleClose} />,
    /*     event: <EventContent handleClose={handleClose} />, */
    /*     deliveryEmail: <DeliveryEmailContent handleClose={handleClose} />, */
    /*     membersAreaIntern: <MembersAreaIntern handleClose={handleClose} name={info?.name} />, */
  }

  return (
    <Sheet open={id === Drawers.UPLOADS_DRAWER} onOpenChange={() => {
      if (selectDrawerAction === 'initial') {
        handleClose()
      }
    }}>
      <SheetContent>
          {(selectDrawerAction !== 'initial' && !info?.isEdit) && <p onClick={() => setSelectDrawerAction('initial')} className='text-xs font-semibold text-gray-500 absolute top-3 cursor-pointer'>{'<'} {t('back')}</p>}
          {body[selectDrawerAction]}
      </SheetContent>
    </Sheet>
  )
}
