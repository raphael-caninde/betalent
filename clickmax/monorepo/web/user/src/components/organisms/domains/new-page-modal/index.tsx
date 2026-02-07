import { Button, ErrorField, Icons, Input, Label, Modal, Select, TextArea } from '@clickmax/ui'
import { pageTypes } from '@clickmax/ui-config'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import PageSchema from '@/schemas/page'
import { useEditDomainMutation } from '@/services/domains/use-domain-mutation'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import { usePageCreateMutation } from '@/services/pages/use-page-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { formatPath } from '@/utils/formatters'
import ModalTemplatePageList from './modal-template-page-list'

export const NewPageModal = NiceModal.create(
  ({
    projectId,
    projectSlug,
    domainId,
  }: {
    projectId: string
    projectSlug: string
    domainId: string
  }) => {
    const { visible, close } = useSheet()
    const [selectedBlankPage, setSelectedBlankPage] = useState(false)
    const { t: translations } = useTranslation()
    const templatePagesT = translations('TemplatePages', {
      returnObjects: true,
    })
    const t = translations('CreatePage', {
      returnObjects: true,
    })
    const t2 = translations('PageTypes', {
      returnObjects: true,
    })
    const t3 = translations('SchemaErrors', {
      returnObjects: true,
    })

    const { data: domainData } = useShowDomainQuery({ domainId })
    const { mutateAsync: create, isPending: isCreatingPage } = usePageCreateMutation()
    const { mutateAsync: editDomain, isPending: isEditingDomain } = useEditDomainMutation()

    const {
      handleSubmit,
      clearErrors,
      register,
      setValue,
      formState: { errors },
    } = useForm({
      resolver: zodResolver(PageSchema.create),
      mode: 'all',
    })

    useEffect(() => {
      setValue('domainId', domainData?.id)
      setValue('name', '')
    }, [setValue])

    const handleInputPathChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
      const value = event.target.value
      const inputPathFormatted = formatPath(value)
      setValue('slug', inputPathFormatted)
    }

    const handleClose = () => {
      close()
    }

    function handleSelectTemplate(templateId: string) {
      void editDomain(
        {
          domainId: domainData?.id || '',
          pageId: templateId,
          projectId,
          options: domainData?.options ? domainData?.options : { privacy: '' },
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            close()
            return
          },
        },
      )
    }

    const onSubmit = handleSubmit(async (data) => {
      if (domainData?.projectSlug) {
        await create(
          {
            name: data.name,
            slug: domainData.projectSlug,
            type: data.type,
            domainId: domainData.id,
            description: data.description,
            configs: data.configs,
            publishTemplate: false,
            editorVersion: 'v2',
          },
          {
            onSuccess: (payload) => {
              handleSelectTemplate(payload.page.id)
            },
          },
        )
      }
    })

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="flex h-[717px] max-h-[680px] w-full max-w-[1350px] items-center self-stretch p-0">
            <Modal.Title className="flex w-full items-center justify-between px-6 py-7">
              <h2 className="text-left font-semibold text-black-base text-xs uppercase leading-[140%] tracking-[0.48px]">
                {templatePagesT.addPage}
              </h2>
              <Icons.Close
                width={28}
                height={28}
                onClick={handleClose}
                className="cursor-pointer rounded-full border-2 border-gray-800 p-1"
              />
            </Modal.Title>
            <div className="relative flex w-full flex-1 flex-col items-center gap-10 self-stretch overflow-y-auto bg-[#F8F9FA] p-7">
              {(isEditingDomain || isCreatingPage) && (
                <div className="absolute inset-0 z-20 flex items-center justify-center gap-4 bg-[#000]/70 backdrop-blur-lg">
                  <Icons.Spinner className="animate-spin text-white" />
                  <span className="text-white">{t.updating}</span>
                </div>
              )}
              {selectedBlankPage ? (
                <>
                  <div className="w-full">
                    <button
                      type="button"
                      className="flex cursor-pointer items-center gap-2 px-8"
                      onClick={() => setSelectedBlankPage(false)}
                    >
                      <Icons.NeutralArrow
                        width={16}
                        height={16}
                        className="rotate-180 stroke-gray-500"
                      />
                      <span className="-tracking-[0.036px] font-semibold text-gray-500 text-lg leading-[140%]">
                        {templatePagesT.addPageBlank}
                      </span>
                    </button>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      void onSubmit(e)
                    }}
                    className="flex h-full w-full flex-col items-center justify-between pt-5 pr-7"
                  >
                    <div className="flex w-full flex-col gap-8">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="name" className="font-medium" required>
                          {templatePagesT.Data.CreatePageDrawer.nameInputLabel}
                        </Label>

                        <Input.Field
                          type="text"
                          id="name"
                          placeholder={templatePagesT.Data.CreatePageDrawer.nameInputPlaceholder}
                          {...register('name', {
                            onChange: (e) => {
                              handleInputPathChange(e)
                            },
                          })}
                        />
                        {errors.slug?.message && (
                          <ErrorField className="mt-0">
                            {t3[errors.slug?.message as keyof typeof t3]}
                          </ErrorField>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label htmlFor="name" className="font-medium">
                          {templatePagesT.Data.CreatePageDrawer.descriptionInputLabel}
                        </Label>

                        <TextArea
                          placeholder={
                            templatePagesT.Data.CreatePageDrawer.descriptionInputPlaceholder
                          }
                          onValueChange={(value) => {
                            setValue('description', value)
                          }}
                        />
                      </div>

                      <div className="w-full">
                        <Label htmlFor="type" className="font-medium text-sm" required>
                          {templatePagesT.Data.CreatePageDrawer.pageTypeSelectLabel}
                        </Label>

                        <Select.Root
                          items={Object.entries(pageTypes).map(([key, value]) => ({
                            id: key,
                            value: t2[value as keyof typeof t2],
                          }))}
                          onSelectedItemChange={({ selectedItem }) => {
                            if (selectedItem) {
                              setValue('type', selectedItem.value)
                              clearErrors('configs.formRedirectUrl')
                              setValue('configs.formRedirectUrl', '')
                            }
                          }}
                        >
                          <div className="menu-scroll relative w-full">
                            <Select.Button
                              placeholder={
                                templatePagesT.Data.CreatePageDrawer.pageTypeSelectPlaceholder
                              }
                              hasError={'type' in errors}
                              className={cn(
                                'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                              )}
                            >
                              {({ isOpen, selectedItem, placeholder }) => {
                                return (
                                  <>
                                    <p className="font-medium text-sm">
                                      {selectedItem ? selectedItem?.value : placeholder}
                                    </p>

                                    {
                                      <Icons.ArrowDown
                                        width={16}
                                        height={16}
                                        className={cn(
                                          'stroke-[#565C61]',
                                          !isOpen
                                            ? 'rotate-0 transition-transform'
                                            : 'rotate-180 transition-transform',
                                        )}
                                      />
                                    }
                                  </>
                                )
                              }}
                            </Select.Button>
                            <Select.List className="z-[999] mt-2 max-h-[250px] rounded-3xl border bg-white p-0">
                              {({ highlightedIndex, getItemProps, items }) =>
                                items.map((item, index) => (
                                  <li
                                    className="cm-select-item z-[999] flex h-[56px] items-center gap-4 truncate p-6"
                                    key={item.value}
                                    data-state={
                                      highlightedIndex === index ? 'selected' : 'unselected'
                                    }
                                    {...getItemProps({
                                      item: {
                                        id: item.value,
                                        value: item.value,
                                      },
                                      index,
                                    })}
                                  >
                                    <div className="w-full text-start">
                                      <p className="font-semibold text-heading text-sm">
                                        {item.value}
                                      </p>
                                    </div>
                                  </li>
                                ))
                              }
                            </Select.List>
                          </div>
                        </Select.Root>
                      </div>
                    </div>

                    <div className="flex w-full justify-end gap-4 p-[10x] pt-[46px]">
                      <Button
                        type="button"
                        variant="outlined"
                        className="flex w-[87px] items-center justify-center border-0 bg-transparent px-4 py-2"
                        onClick={handleClose}
                      >
                        {templatePagesT.Data.CreatePageDrawer.cancelButton}
                      </Button>
                      <Button
                        type="submit"
                        isLoading={isEditingDomain}
                        className="flex min-w-[224px] items-center justify-center"
                      >
                        {templatePagesT.Data.CreatePageDrawer.createButton}
                      </Button>
                    </div>
                  </form>
                </>
              ) : (
                <ModalTemplatePageList
                  showPageCreatorCard
                  showPackImages={false}
                  showPageTypeFilters
                  onSelect={handleSelectTemplate}
                  onSelectBlankPage={() => setSelectedBlankPage(true)}
                  onSelectKey="id"
                  projectSlug={projectSlug}
                />
              )}
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
