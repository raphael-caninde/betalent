'use client'

import { useTranslations } from 'next-intl'
import { Label, SectionBox, Button, Input, Icons, Select, TextArea } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { WorkflowSchema } from '@/schemas'
import { useParams, useRouter } from 'next/navigation'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { useSnapshot } from 'valtio'
import { cn } from '@/utils/classnames'
import { workflowCategories } from '@/constants'
import NotFoundPage from '@/pages/404'
import { useState } from 'react'
import { FileDrop } from '@/components/molecules'
import {
  Icons as IconsAtoms,
  TooltipIcon,
  Typography,
} from '@/components/atoms'

export default function Body () {
  const t = useTranslations('CreateWorkflow.Template')
  const tCategories = useTranslations('CreateWorkflow.Categories')

  const { projectSlug } = useParams()
  const router = useRouter()

  const { project: { allProjectList }, user } = useSnapshot(globalStore)

  const projectInfo = allProjectList.data?.find(data => projectSlug === data.slug)

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)
  const [type, setType] = useState('free')
  const [fileInfo, setFileInfo] = useState(null)

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(WorkflowSchema.createTemplate),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const newData = Object.assign(data, {
      mode: 'template',
    })

    const { isSuccess, error, response } = await globalActions.workflow.create({ projectId: projectInfo.id, ...newData })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/automations/${response.id}/editor`)

      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const handleRemoveFile = () => {
    setFileInfo(null)
    setValue('icon', null)
  }

  const handleChangeFile = async (files) => {
    const file = files[0]

    const isValidFile = ['img/jpg', 'image/jpeg', 'image/png']?.includes(file.type)
    const isWithinSizeLimit = file.size <= 2 * 1024 * 1024

    if (!isValidFile) {
      globalActions.toast.open({ title: t('ToastType.title'), description: t('ToastType.description'), type: 'error' })

      return
    }

    if (!isWithinSizeLimit) {
      globalActions.toast.open({ title: t('ToastSize.title'), description: t('ToastSize.description'), type: 'error' })

      return
    }

    const { isSuccess, fileInfo } = await globalActions.templateWorkflow.crmUploads(file)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('ToastUpload.title'),
        description: t('ToastUpload.description'),
        type: 'success',
      })

      setValue('icon', fileInfo.url)
      setFileInfo(fileInfo)
    }
  }

  const icon = watch('icon')

  if (!user.profile.template) {
    return (
      <NotFoundPage />
    )
  }

  return (
    <form onSubmit={onSubmit} className='flex flex-col gap-8 mt-10'>
      <SectionBox.Assembled headingClassName='flex flex-col gap-8' title={t('title')} subtitle={t('subtitle')} >
        <div className='w-full flex flex-col gap-4'>
          <Label >{t('labelName')}</Label>
          <Input.Field placeholder={t('placeholderName')} {...register('name')} error={'name' in errors} />
        </div>
        <div className='w-full flex flex-col gap-4 mt-6'>
          <Label >{t('labelDescription')}</Label>
          <TextArea placeholder={t('placeholderDescription')} {...register('goal')} error={'name' in errors} />
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={t('titleCategories')} subtitle={t('subtitleCategories')}>
        <div className='hidden w-full flex-row justify-between gap-3 rounded-[32px] p-2 bg-details-hover2'>
          <button
            type='button'
            className={cn(
              'w-full px-6 py-3 rounded-[32px] bg-details-hover2',
              {
                'bg-white shadow': type === 'free'
              }
            )}
            onClick={() => setType('free')}
          >
            <span
              className={cn(
                'text-center text-[#6b7280] text-sm font-semibold font-manrope leading-none',
                {
                  'text-heading': type === 'free'
                }
              )}
            >
              {t('free')}
            </span>
          </button>
          <button
            type='button'
            className={cn(
              'w-full px-6 py-3 rounded-[32px] bg-details-hover2',
              {
                'bg-white shadow': type === 'premium'
              }
            )}
            onClick={() => setType('premium')}
          >
            <span
              className={cn(
                'text-center text-[#6b7280] text-sm font-semibold font-manrope leading-none',
                {
                  'text-heading': type === 'premium'
                }
              )}
            >
              {t('premium')}
            </span>
          </button>
          <button
            type='button'
            className={cn(
              'hidden w-full px-6 py-3 rounded-[32px] bg-details-hover2',
              {
                'bg-white shadow': type === 'especial'
              }
            )}
            onClick={() => setType('especial')}
          >
            <span
              className={cn(
                'text-center text-[#6b7280] text-sm font-semibold font-manrope leading-none',
                {
                  'text-heading': type === 'especial'
                }
              )}
            >
              {t('especial')}
            </span>
          </button>
        </div>

        {type === 'especial' && <div className='w-full flex flex-col gap-4 mt-6'>
          <Label>{t('labelOffer')}</Label>
          <Select.Root
            items={workflowCategories.map(value => ({
              name: tCategories(value),
              value,
            }))}
            onSelectedItemChange={({ selectedItem }) => {
              setValue('offer', selectedItem.value)
            }}
          >
            <div className="relative menu-scroll w-full">
              <Select.Button
                placeholder={t('placeholderOffer')}
                hasError={'category' in errors}
                className={cn(
                  'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4'
                )}
              >
                {({ isOpen, selectedItem, placeholder }) => {
                  return (
                    <>
                      <p className="text-sm font-medium">
                        {selectedItem
                          ? selectedItem?.name
                          : placeholder}
                      </p>
                      {
                        <Icons.ArrowDown
                          width={16}
                          height={16}
                          className={cn(
                            'stroke-subtitle',
                            !isOpen
                              ? 'rotate-0 transition-transform'
                              : 'rotate-180 transition-transform'
                          )}
                        />
                      }
                    </>
                  )
                }}
              </Select.Button>
              <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                {({ highlightedIndex, getItemProps, items }) => (
                  <>
                    {/* {items.map((item, index) => (
                      <li
                        className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                        key={item.value}
                        data-state={
                          highlightedIndex === index
                            ? 'selected'
                            : 'unselected'
                        }
                        {...getItemProps({
                          item: { id: item.name, value: item.value },
                          index,
                        })}
                      >
                        <div className="w-full text-start">
                          <p className="text-heading text-sm font-semibold">
                            {item.name}
                          </p>
                        </div>
                        {item.active && (
                          <Icons.CheckCircle
                            width={16}
                            height={16}
                            className="fill-primary-500"
                          />
                        )}
                      </li>
                    ))} */}
                  </>
                )}
              </Select.List>
            </div>
          </Select.Root>
        </div>}

        <hr className='hidden my-8'/>

        <div className='w-full flex flex-col gap-4 mt-6'>
          <Label>{t('categoryAutomation')}</Label>
          <Select.Root
            items={workflowCategories.map(value => ({
              name: tCategories(value),
              value,
            }))}
            onSelectedItemChange={({ selectedItem }) => {
              setValue('category', selectedItem.value)
            }}
          >
            <div className="relative menu-scroll w-full">
              <Select.Button
                placeholder={t('placeholderCategory')}
                hasError={'category' in errors}
                className={cn(
                  'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4'
                )}
              >
                {({ isOpen, selectedItem, placeholder }) => {
                  return (
                    <>
                      <p className="text-sm font-medium">
                        {selectedItem
                          ? selectedItem?.name
                          : placeholder}
                      </p>
                      {
                        <Icons.ArrowDown
                          width={16}
                          height={16}
                          className={cn(
                            'stroke-subtitle',
                            !isOpen
                              ? 'rotate-0 transition-transform'
                              : 'rotate-180 transition-transform'
                          )}
                        />
                      }
                    </>
                  )
                }}
              </Select.Button>
              <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                {({ highlightedIndex, getItemProps, items }) => (
                  <>
                    {items.map((item, index) => (
                      <li
                        className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                        key={item.value}
                        data-state={
                          highlightedIndex === index
                            ? 'selected'
                            : 'unselected'
                        }
                        {...getItemProps({
                          item: { id: item.name, value: item.value },
                          index,
                        })}
                      >
                        <div className="w-full text-start">
                          <p className="text-heading text-sm font-semibold">
                            {item.name}
                          </p>
                        </div>
                        {item.active && (
                          <Icons.CheckCircle
                            width={16}
                            height={16}
                            className="fill-primary-500"
                          />
                        )}
                      </li>
                    ))}
                  </>
                )}
              </Select.List>
            </div>
          </Select.Root>
        </div>

        <hr className='my-8'/>

        <div
          className={cn('w-full rounded mt-6', {
            'border border-red-500': 'icon' in errors
          })}
        >
          <FileDrop
            fileDropConfig={{
              onDrop: handleChangeFile,
              accept: { 'image/*': ['.png', '.jpeg', '.jpg', '.svg'] }
            }}
            className='flex cursor-pointer flex-col h-[256px] gap-4 items-center justify-center rounded-2xl bg-[#F8F9FA] text-gray-900 shadow-sm p-7 leading-4 focus:ring-inset focus:ring-primary-max text-center'>
            {
              icon
                ? (
                    <img
                      src={icon}
                      alt='Preview'
                      className="w-full h-[256px] object-cover rounded-2xl"
                    />
                  )
                : (
              <>
                <IconsAtoms.Image
                  size={72}
                  width={72}
                  className='stroke-primary-ultra inline'
                  stroke='#1D0092'
                />
                <Typography.Body size='sm' className='text-[#1D0092] font-bold mt-4'>
                  {t('titleImage')}
                </Typography.Body>
                <Typography.Subtitle size='sm' className='text-text-lighter'>
                  {t('placeholderImage')}
                </Typography.Subtitle>
              </>
                  )}
          </FileDrop>
        </div>

        {icon && <div className="flex flex-row justify-between items-center w-full mt-4">
          <div className="flex flex-row gap-2 items-center">
            <div className='bg-[#F8F9FA] py-3 px-3 rounded'>
              <IconsAtoms.File
                width={20}
                height={20}
                className='stroke-primary-ultra inline pointer-events-none'
                    stroke='#1D0092'
              />
            </div>
            <span
              size="xs"
              className="text-gray-900 truncate max-w-[150px]"
              title={fileInfo?.name}
            >
              {fileInfo?.name}
            </span>
          </div>

          <div className='flex flex-row items-center'>
            <span size="xs" className="text-gray-900 uppercase">
              {fileInfo?.type.split('/')[1]}
            </span>

            <div className="h-[18px] w-[2px] bg-gray-900 mx-2 border"></div>

            <span size="xs" className="text-gray-900">
              {(fileInfo?.size / 1024 / 1024).toFixed(2)} MB
            </span>

            <div className="h-[18px] w-[2px] bg-gray-900 mx-2 border"></div>

            <Button
              variant="outline"
              size="small"
              onClick={handleRemoveFile}
            >
              <TooltipIcon title={t('deleteImage')}>
                <Icons.Delete
                  width={20}
                  height={20}
                  className='stroke-subtitle pointer-events-none'
                />
              </TooltipIcon>
            </Button>
          </div>
        </div>}

      </SectionBox.Assembled>

      <div className='flex w-full mt-8 border-none justify-end gap-4'>
        <Button
          type='submit'
          variant='solid'
          size='large'
          className="min-w-[241px]"
        >
          {t('submit')}
        </Button>
      </div>
    </form>
  )
}
