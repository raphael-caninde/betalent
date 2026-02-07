'use client'

import { Button, Input, Label, Modal, Select, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'

import { Icons, TooltipIcon, Typography } from '@/components/atoms'
import { Modals, workflowCategories } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { FileDrop } from '@/components/molecules'
import { WorkflowSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'

export default function TemplateModal () {
  const t = useTranslations('Automations.Template')
  const tCreate = useTranslations('CreateWorkflow.Categories')
  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const [fileInfo, setFileInfo] = useState(null)

  const {
    modal: { id },
    templateWorkflow: { flow },
    project: { allProjectList },
  } = useSnapshot(globalStore)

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
    const projectInfo = allProjectList.data?.find(data => projectSlug === data.slug)
    const newData = Object.assign(data, {
      mode: 'template',
      projectId: projectInfo?.id
    })

    const { isSuccess, error } = await globalActions.workflow.update({ id: flow.data.id, data: newData })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('ToastSuccess.title'),
        description: t('ToastSuccess.description'),
        type: 'success',
      })

      await globalActions.workflow.listAll({ projectId: projectInfo.id })
      return handleClose()
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  async function enableShare (item) {
    await globalActions.shareWorkflow.enableShare({ id: flow?.data?.id, shareSingle: item })
    await globalActions.shareWorkflow.getFlow(flow?.data?.id)
  }

  useEffect(() => {
    if (flow.data?.id) {
      if (!flow.data?.shareId) {
        enableShare()
      }

      if (flow.data.name) {
        setValue('name', flow.data.name)
      }
      if (flow.data.goal) {
        setValue('goal', flow.data.goal)
      }
      if (flow.data.icon) {
        setValue('icon', flow.data.icon)
      }
      if (flow.data.category) {
        setValue('category', flow.data.category)
      }
    }
  }, [flow])

  const handleClose = () => {
    globalActions.shareWorkflow.setFlow(null)
    globalActions.modal.close()
  }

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

  return (
    <Modal.Root open={id === Modals.SAVE_TEMPLATE_AUTOMATIONS} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='py-8 px-6 flex-row justify-between items-start gap-6 max-w-[845px] min-w-[845px]'>
          <Modal.Cancel className='absolute -top-10 right-0'>
            <div className='w-6 h-6 flex justify-center items-center rounded-full leading-none bg-[#f9fafb]'>
              <Icons.Close width={15} height={15} className='stroke-heading w-3 h-3' />
            </div>
          </Modal.Cancel>

          <div className='relative flex flex-row justify-between items-start gap-6 w-full max-h-[70vh] overflow-y-scroll'>
            <Modal.Title className='w-auto text-start text-heading text-[22px] font-semibold font-manrope leading-tight sticky top-0'>
              {t('titleModal')}
            </Modal.Title>

            <div className='w-full max-w-[489px] flex flex-col pr-5'>
              <span className='text-heading text-base font-semibold font-manrope leading-tight'>
                {t('title')}
              </span>
              <span className='text-heading text-sm font-medium font-manrope leading-tight mt-4'>
                {t('description')}
              </span>

              <hr className='h-px w-full bg-details-line my-8' />

              <form onSubmit={onSubmit} className='flex flex-col gap-8'>
                <div className='flex flex-col gap-4'>
                  <Label>
                    {t('Form.nameLabel')}
                  </Label>
                  <Input.Field error={'name' in errors} placeholder={t('Form.namePlaceholder')} {...register('name')} />
                </div>
                <div className='flex flex-col gap-4'>
                  <Label>
                    {t('Form.descriptionLabel')}
                  </Label>
                  <TextArea error={'goal' in errors} placeholder={t('Form.descriptionPlaceholder')} {...register('goal')} />
                </div>
                <div className='w-full flex flex-col gap-4 mt-6'>
                  <Label>{t('Form.categoryLabel')}</Label>
                  <Select.Root
                    items={workflowCategories.map(value => ({
                      name: tCreate(value),
                      value,
                    }))}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('category', selectedItem.value)
                    }}
                  >
                    <div className='relative menu-scroll w-full'>
                      <Select.Button
                        placeholder={t('Form.categoryPlaceholder')}
                        hasError={'category' in errors}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className='text-sm font-medium'>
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
                      <Select.List className='bg-white border rounded-3xl max-h-[250px] mt-2 p-0'>
                        {({ highlightedIndex, getItemProps, items }) => (
                          <>
                            {items.map((item, index) => (
                              <li
                                className='cm-select-item h-[56px] truncate p-6 flex items-center gap-4'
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
                                <div className='w-full text-start'>
                                  <p className='text-heading text-sm font-semibold'>
                                    {item.name}
                                  </p>
                                </div>
                                {item.active && (
                                  <Icons.CheckCircle
                                    width={16}
                                    height={16}
                                    className='fill-primary-500'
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
                <div className='flex flex-col gap-4'>
                  <div
                    className={cn('w-full rounded', {
                      'border border-red-500': 'icon' in errors
                    })}
                  >
                    <FileDrop
                      fileDropConfig={{
                        onDrop: handleChangeFile,
                        accept: { 'image/*': ['.png', '.jpeg', '.jpg'] }
                      }}
                      className='flex cursor-pointer flex-col h-[256px] gap-4 items-center justify-center rounded-2xl bg-[#F8F9FA] text-gray-900 shadow-sm p-7 leading-4 focus:ring-inset focus:ring-primary-max text-center'
                    >
                      {
                        icon
                          ? (
                              <img
                                src={icon}
                                alt='Preview'
                                className='w-full h-[256px] object-cover rounded-2xl'
                              />
                            )
                          : (
                              <>
                                <Icons.Image
                                  size={72}
                                  width={72}
                                  className='stroke-primary-ultra inline'
                                  stroke='#1D0092'
                                />
                                <Typography.Body size='sm' className='text-[#1D0092] font-bold mt-4'>
                                  {t('Form.imageLabel')}
                                </Typography.Body>
                                <Typography.Subtitle size='sm' className='text-text-lighter'>
                                  {t('Form.imagePlaceholder')}
                                </Typography.Subtitle>
                              </>
                            )
                      }
                    </FileDrop>
                  </div>

                  {icon && <div className='flex flex-row justify-between items-center w-full mt-4'>
                    <div className='flex flex-row gap-2 items-center'>
                      <div className='bg-[#F8F9FA] py-3 px-3 rounded'>
                        <Icons.File
                          width={20}
                          height={20}
                          className='stroke-primary-ultra inline pointer-events-none'
                          stroke='#1D0092'
                        />
                      </div>
                      <span
                        size='xs'
                        className='text-gray-900 truncate max-w-[150px]'
                        title={fileInfo?.name}
                      >
                        {fileInfo?.name}
                      </span>
                    </div>

                    <div className='flex flex-row items-center'>
                      <span size='xs' className='text-gray-900 uppercase'>
                        {fileInfo?.type.split('/')[1]}
                      </span>

                      <div className='h-[18px] w-[2px] bg-gray-900 mx-2 border' />

                      <span size='xs' className='text-gray-900'>
                        {(fileInfo?.size / 1024 / 1024).toFixed(2)} MB
                      </span>

                      <div className='h-[18px] w-[2px] bg-gray-900 mx-2 border' />

                      <Button
                        variant='outline'
                        size='small'
                        onClick={handleRemoveFile}
                      >
                        <TooltipIcon title={t('delete')}>
                          <Icons.Delete
                            width={20}
                            height={20}
                            className='stroke-subtitle pointer-events-none'
                          />
                        </TooltipIcon>
                      </Button>
                    </div>
                  </div>}
                </div>

                <div className='flex items-center justify-end gap-4'>
                  <Button type='button' variant='outlined' onClick={() => handleClose()}>
                    {t('Form.cancel')}
                  </Button>
                  <Button type='submit' variant='solid'>
                    {t('Form.save')}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
