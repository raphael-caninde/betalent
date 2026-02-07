'use client'

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useSnapshot } from 'valtio'
import { Drawers } from '@/constants'
import { cn } from '@/utils/classnames'
import { useForm } from 'react-hook-form'
import { useTranslations } from 'next-intl'
import { drawerActions } from '@/store/ducks/drawer'
import { globalStore, globalActions } from '@/store'
import { zodResolver } from '@hookform/resolvers/zod'
import MembersAreaSchema from '@/schemas/membersArea'
import { Icons as IconsAtom } from '@/components/atoms'
import { Button, Label, Input } from '@clickmax/ui'
import { useRouter } from 'next/navigation'
import { membersAreaActions } from '@/store/ducks/membersArea'

export default function CreateMembersAreaDrawer () {
  const t = useTranslations('CreateMembersArea.Drawer')
  const router = useRouter()

  const {
    register,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(MembersAreaSchema.create),
    mode: 'all',
  })

  const watchNameField = watch('name')

  const {
    drawer: { id },
    membersArea: { create }
  } = useSnapshot(globalStore)

  const handleClose = () => {
    setValue('name', '')
    drawerActions.close()
    reset()
  }

  const onSubmit = async () => {
    const payload = {
      name: watch('name'),
      theme: 'dark',
      domain: null,
      url: null,
      logoUrl: null,
      courses: []
    }

    const { isSuccess, response } = await globalActions.membersArea.create(payload)

    if (isSuccess) {
      const { id } = response
      globalActions.toast.open({
        title: t('ToastSuccess.title'),
        description: t('ToastSuccess.description'),
        type: 'success',
      })
      handleClose()
      router.push(`/members-area/${id}/course/list`)
      return
    }

    membersAreaActions.updateMembersAreaInfo(response)

    globalActions.toast.open({ type: 'error', title: t('ToastError.title'), description: t('ToastError.description') })

    handleClose()
  }

  return (
    <Sheet open={id === Drawers.CREATE_MEMBERS_AREA} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col justify-between'>
        <div>
          <SheetHeader className="pb-8">
            <SheetTitle>
              {t('title')}
            </SheetTitle>
          </SheetHeader>

          <div className="w-full flex flex-col gap-8 px-5 py-8 bg-[#F8F9FA] rounded-2xl">
            <div className="flex flex-col gap-3">
              <Label className='text-sm font-medium'>{t('nameLabel')}</Label>
              <Input.Field
                placeholder={t('nameplaceholder')}
                {...register('name')}
                error={'name' in errors}
              />
            </div>
          </div>
          <SheetFooter
            className={cn(
              'sm:flex-col sm:items-center sm:justify-center pt-[46px]'
            )}
          >
            <Button className="btn min-w-[288px] py-4 px-6 flex items-center justify-center" disabled={watchNameField === ''} isLoading={create.isLoading} onClick={() => {
              onSubmit()
            }}>
              {t('create')}
            </Button>
          </SheetFooter>
        </div>

        <div className='w-full flex gap-2 items-center justify-between p-3 bg-gray-100'>
          <IconsAtom.CircleInfo width={24} height={24}/>
          <p className='text-xs font-medium text-black-base'>{t('info')}</p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
