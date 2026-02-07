'use client'

import { SortableList, SortableItem, ClassBanner } from '@/components/molecules'
import { InputField, Label, Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { v4 as uuid } from 'uuid'
import { zodResolver } from '@hookform/resolvers/zod'
import MembersAreaSchema from '@/schemas/membersArea'
import { useForm } from 'react-hook-form'
import { globalActions, globalStore } from '@/store'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { useParams, useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'

export default function Body () {
  const [isUpdatable, setIsUpdatable] = useState(false)
  const { courseId, membersAreaId } = useParams()
  const t = useTranslations('CreateModules.Modules')

  const {
    register,
    watch,
    control,
    setValue,
  } = useForm({
    resolver: zodResolver(MembersAreaSchema.courses),
    mode: 'all',
  })

  const { membersArea: { modulesWithLessons } } = useSnapshot(globalStore)

  const modulesWatch = watch('modules')
  const router = useRouter()

  async function loadModules () {
    const { response } = await membersAreaActions.getAllModules(courseId)

    if (response && response.length > 0) {
      setIsUpdatable(true)

      const { isSuccess } = await membersAreaActions.getModulesWithLessons(response)

      if (!isSuccess) {
        globalActions.toast.open({
          title: t('errorLoadModulesTitle'),
          description: t('errorLoadModules'),
          type: 'error',
        })
        return
      }
    }
    addNewModules()
  }

  function addNewModules () {
    const newModule = {
      id: uuid(),
      title: '',
      classes: []
    }
    setValue('modules', modulesWatch && modulesWatch.length > 0 ? [...modulesWatch, newModule] : [newModule])
  }

  useEffect(() => {
    loadModules()
  }, [])

  useEffect(() => {
    if (modulesWithLessons?.data?.length > 0) {
      setValue('modules', modulesWithLessons.data)
    }
  }, [modulesWithLessons])

  function setNewSortArray (sortArray) {
    setValue('modules', sortArray)
  }

  async function saveModules () {
    const { isSuccess } = await membersAreaActions.createModulesWithLessons(courseId, modulesWatch, isUpdatable)

    if (!isSuccess) {
      globalActions.toast.open({
        title: t('errorTitleLessons'),
        description: t('errorDescriptionLessons'),
        type: 'error',
      })
      return
    }

    globalActions.toast.open({
      title: t('successTitleLessons'),
      description: t('successDescriptionLessons'),
      type: 'success',
    })

    router.push(`/members-area/${membersAreaId}/course/list`)
  }

  return (
    <>
      <SortableList items={modulesWatch} setItems={setNewSortArray}>
        <ul className='p-0 m-0 list-none'>
          {modulesWatch && modulesWatch.map((module, idItem) => (
            <SortableItem key={module.id} id={module.id} indexModule={idItem}>
              <div className="grid grid-cols-12 gap-4 w-full p-[24px]">
                <div className="col-span-3">
                  <p className="text-xl font-medium">{`${t('bannerTitle')} ${idItem + 1}`}</p>
                </div>

                <div className="col-span-9 flex flex-col">
                  <div className="flex flex-col">
                    <Label className='text-sm font-normal mb-3'>{t('labelInputModules')}</Label>
                    <InputField
                      {...register(`modules[${idItem}].title`)}
                      placeholder="Ex: Nomade Milionário"
                      size="medium"
                      className="w-full"
                    />
                  </div>
                  <hr className="my-4" />

                  <div className="w-full flex justify-center items-center rounded-2xl">
                    <ClassBanner control={control} register={register} setValue={setValue} moduleIndex={idItem} module={module} watch={watch} />
                  </div>
                </div>
              </div>
            </SortableItem>
          ))}
        </ul>
      </SortableList>
      <div className='flex justify-between mt-4'>
        <Button variant='outlined' className='min-w-[289px]' onClick={() => addNewModules()}>
          {t('btnLabelNewModule')}
        </Button>
        <Button className='min-w-[289px]' onClick={() => saveModules()}>
          {t('save')}
        </Button>
      </div>
    </>
  )
}
