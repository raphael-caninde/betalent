'use client'

import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useErrors } from '@/hooks'
import ModalTemplatePageList from './ModalTemplatePageList'
import { Button, ErrorField, Icons, Input, Label, Modal, Select, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { PageSchema } from '@/schemas'
import { formatPath } from '@/utils/formatters'
import { pageTypes } from '@clickmax/config'

export default function NewPage () {
  const { modal, domain, page } = useSnapshot(globalStore)

  const templatePagesT = useTranslations('TemplatePages')
  const t = useTranslations('CreatePage')
  const t2 = useTranslations('PageTypes')
  const t3 = useTranslations('SchemaErrors')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const [selectedTemplate, setSelectedTemplate] = useState('')

  const handleClose = () => {
    setSelectedTemplate('')
    globalActions.modal.close()
    globalStore.page.create.isSuccess = false
  }

  function handleSelectTemplate (templateId) {
    setSelectedTemplate(templateId)
  }

  useEffect(() => {
    if (selectedTemplate) {
      setValue('domainId', domain.show.data.id)
      setValue('name', '')
      setValue('templateId', selectedTemplate)

      selectedTemplate !== 'blank' && globalActions.page.showInfo({ pageId: selectedTemplate })
    }
  }, [selectedTemplate])

  useEffect(() => {
    if (page?.showInfo?.data) {
      setValue('editorVersion', page.showInfo.data.editorVersion || 'v2')
    }

    if (page?.showInfo?.data?.editorVersion === 'v1' && watch('type') === 'Captura') {
      setValue('configs.formRedirectUrl', '')
    }
  }, [page.showInfo?.data])

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)
    setValue('slug', inputPathFormatted)
  }

  const {
    handleSubmit,
    clearErrors,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(PageSchema.create),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    selectedTemplate === 'blank' && delete data.templateId
    const { isSuccess: pageSuccessfullyCreated, response: createdPage, error } = await globalActions.page.create({
      projectSlug: domain.show.data.projectSlug,
      ...data,
    })

    if (pageSuccessfullyCreated) {
      const { isSuccess: newPageDomain } = await globalActions.domain.edit({
        domainId: domain.show.data.id,
        pageId: createdPage.id,
        projectId: modal.info.projectId,
        options: domain.show.data.options ? domain.show.data.options : { privacy: '' }
      })

      if (newPageDomain) {
        globalActions.toast.open({
          title: t('Toast.title'),
          description: t('Toast.description'),
          type: 'success',
        })
        handleClose()
        return
      }
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Pages', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  return (
    <Modal.Root open={modal.id === Modals.NEW_PAGE_DOMAIN} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
          <Modal.Content className='flex w-full items-center self-stretch max-w-[1350px] max-h-[680px] h-[717px] p-0'>
            <Modal.Title className='flex w-full items-center justify-between px-6 py-7'>
              <h2 className='text-left text-xs font-semibold uppercase leading-[140%] tracking-[0.48px] text-primary-800'>
                {templatePagesT('addPage')}
              </h2>
              <Icons.Close width={28} height={28} onClick={handleClose} className='cursor-pointer rounded-full border-2 border-gray-800 p-1' />
            </Modal.Title>
            {selectedTemplate &&
              <div className='w-full'>
                <button type='button' className='flex cursor-pointer items-center gap-2 px-8' onClick={() => setSelectedTemplate('')}>
                  <Icons.NeutralArrow width={16} height={16} className='stroke-gray-500 rotate-180' />
                  <span className='text-lg font-semibold leading-[140%] -tracking-[0.036px] text-gray-500'>
                    {templatePagesT('addPageModel')}
                  </span>
                </button>
              </div>
            }
            <div className={cn('flex w-full flex-col items-center gap-10 self-stretch p-7 bg-white', !selectedTemplate && 'overflow-y-auto bg-[#F8F9FA]')}>
              {!selectedTemplate
                ? <ModalTemplatePageList
                  showPageCreatorCard
                  showOnlyMainPackPages={false}
                  showPackImages={false}
                  showPageTypeFilters
                  onSelect={handleSelectTemplate}
                  onSelectKey="id"
                />
                : <div className='flex w-full gap-x-8'>
                  <img src={selectedTemplate !== 'blank' ? page.showInfo.data?.imageUrl || page.showInfo.data?.packImageUrl : 'https://projects.clickmax.io/placeholder.png'} height={500} className={cn('h-[500px] max-w-[608px] min-w-[608px] overflow-hidden rounded-2xl object-cover', selectedTemplate === 'blank' && 'object-none')} />

                <form onSubmit={onSubmit} className="w-full h-full flex flex-col items-center justify-between pt-5 pr-7">
                  <div className='w-full flex flex-col gap-8'>
                    <div className='flex flex-col gap-2'>
                      <Label htmlFor='name' className='font-medium' required>
                        {templatePagesT('Data.CreatePageDrawer.nameInputLabel')}
                      </Label>

                      <Input.Field
                        type='text'
                        id='name'
                        name='name'
                        placeholder={templatePagesT('Data.CreatePageDrawer.nameInputPlaceholder')}
                        {...register('name', {
                          onChange: (e) => {
                            handleInputPathChange(e)
                          }
                        })}
                      />
                      {errors.slug?.message && (
                        <ErrorField className="mt-0">
                          {t3(errors.slug?.message)}
                        </ErrorField>
                      )}
                    </div>

                    <div className='flex flex-col gap-2'>
                      <Label htmlFor='name' className='font-medium'>
                        {templatePagesT('Data.CreatePageDrawer.descriptionInputLabel')}
                      </Label>

                      <TextArea
                        placeholder={templatePagesT('Data.CreatePageDrawer.descriptionInputPlaceholder')}
                        onValueChange={(value) => {
                          setValue('description', value)
                          globalActions.page.setCreating()
                        }}
                      />
                    </div>

                    <div className="w-full">
                        <Label
                          htmlFor="type"
                          className="text-sm font-medium"
                          required
                        >
                          {templatePagesT('Data.CreatePageDrawer.pageTypeSelectLabel')}
                        </Label>

                        <Select.Root
                          items={Object.entries(pageTypes).map(([key, value]) => ({
                            name: t2(key),
                            value,
                          }))}
                          onSelectedItemChange={({ selectedItem }) => {
                            setValue('type', selectedItem.value)
                            clearErrors('configs.formRedirectUrl')
                            setValue('configs.formRedirectUrl', '')
                            globalActions.page.setCreating()
                          }}
                        >
                          <div className="relative menu-scroll w-full">
                            <Select.Button
                              placeholder={templatePagesT('Data.CreatePageDrawer.pageTypeSelectPlaceholder')}
                              hasError={'type' in errors}
                              className={cn(
                                'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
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
                            <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0 z-[999]">
                              {({ highlightedIndex, getItemProps, items }) => (
                                <>
                                  {items.map((item, index) => (
                                    <li
                                      className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4 z-[999]"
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
                  </div>

                  <div className='flex w-full justify-end pt-[46px] gap-4 p-[10x]'>
                    <Button type='button' className="flex w-[87px] items-center justify-center border-0 bg-transparent px-4 py-2 text-primary-800" onClick={handleClose}>
                      {templatePagesT('Data.CreatePageDrawer.cancelButton')}
                    </Button>
                    <Button type='submit' className="flex min-w-[224px] items-center justify-center" >
                      {templatePagesT('Data.CreatePageDrawer.createButton')}
                    </Button>
                  </div>
                </form>
              </div>
              }
            </div>
          </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
