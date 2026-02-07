import { Button, Icons as IconsDS, Label, Modal, SelectWithSearch } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import Icons from '@/components/atoms/icons'
import FileDrop from '@/components/molecules/file-drop'
import { useSheet } from '@/hook/use-sheet'
import { useCreatetagMutation, useImportLeadsMutation } from '@/services/crm/use-crm-mutation'
import { useGetListsQuery, useListTagsQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { formatFileSize } from '@/utils/format-file-size'

export const ImportLeadsModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()

  const t = translations('Leads.ImportLeadsV2', { returnObjects: true })
  const tApplyTag = translations('Leads.ApplyTags', { returnObjects: true })
  const tApplyList = translations('Leads.ApplyLists', { returnObjects: true })

  const { data: tagsData = [] } = useListTagsQuery()
  const { data: listsData } = useGetListsQuery({
    page: 1,
    perPage: 100,
  })

  const { mutateAsync: createTag } = useCreatetagMutation()
  const { mutateAsync: importLeads, isPending } = useImportLeadsMutation()

  const [isChecked, setIsChecked] = useState<boolean | 'indeterminate'>(false)
  const [leadsCsv, setLeadsCsv] = useState<
    | {
        blob: Blob
        file: File
        name: string
        fileSize: string | number
        tagIds?: string[]
        listIds?: string[]
      }
    | undefined
  >()

  const [selectModalAction, setSelectModalAction] = useState<'importLeads' | 'applyTag'>(
    'importLeads',
  )

  const [selectedTagsList, setSelectedTagsList] = useState<
    { id: string; value: string; color: string }[]
  >([])

  const [selectedLists, setSelectedLists] = useState<{ id: string; value: string }[]>([])

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleClose = () => close()

  const handleChangeFile = async (files: File[]) => {
    const file = files[0]
    if (!file) return

    const fileBlob = new Blob([file], { type: file.type })
    setLeadsCsv({
      blob: fileBlob,
      file,
      name: file.name,
      fileSize: formatFileSize(file.size),
    })
  }

  const onCreateTag = async (term: string) => {
    const newData = { name: term, color: '1b0570' }
    await createTag(newData, {
      onSuccess: (res) => {
        appToast.success({
          title: tApplyTag.ToastCreated.title,
          description: tApplyTag.ToastCreated.description,
        })
        setSelectedTagsList((prev) => [
          ...prev,
          {
            id: res.id,
            value: res.name,
            color: res.color,
          },
        ])
      },
    })
  }

  const onSubmit = async () => {
    if (!leadsCsv) return

    await importLeads(
      { leadsCsv: leadsCsv.blob, tagIds: leadsCsv.tagIds, listIds: leadsCsv.listIds },
      {
        onSuccess: (data) => {
          if (data.metrics.success === 0 && data.metrics.failedWithDuplicatedEmail > 0) {
            appToast.error({
              title: t.ToastUpload.titleError,
              description: `${data.metrics.failedWithDuplicatedEmail} ${t.ToastUpload.failedDuplicated}`,
            })
          } else {
            const hasDuplicates = data.metrics.failedWithDuplicatedEmail > 0
            appToast.success({
              title: t.ToastUpload.title,
              description: hasDuplicates
                ? `${data.metrics.success} ${t.ToastUpload.successCreated} ${data.metrics.failedWithDuplicatedEmail} ${t.ToastUpload.failedDuplicated}`
                : t.ToastUpload.description,
            })
          }
          handleClose()
        },
        onError: (error) => {
          if (error.message === 'CSV_RECORD_INCONSISTENT_COLUMNS') {
            appToast.error({
              title: t.ToastUpload.titleError,
              description: t.ToastUpload.descriptionError,
            })
          }
          handleClose()
        },
      },
    )
  }

  useEffect(() => {
    setLeadsCsv((prev) => {
      if (!prev) return undefined
      return {
        ...prev,
        tagIds: selectedTagsList.map((tag) => String(tag.id)),
        listIds: selectedLists.map((list) => String(list.id)),
      }
    })
  }, [selectedTagsList, selectedLists])

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="flex w-full min-w-[640px] max-w-[640px] flex-col items-start gap-6 sm:max-w-[490px]">
          <div className="flex w-full flex-col">
            <div className="mb-6 flex w-full justify-between">
              <Modal.Title className="font-bold text-[32px]">{t.title} </Modal.Title>
              <button type="button" onClick={handleClose}>
                <IconsDS.Close width={10} height={10} className="stroke-gray-500" />
              </button>
            </div>
            <div className="h-[1px] w-full bg-[#edefef]" />
          </div>

          <div className="flex w-full items-center gap-1.5">
            <div className="h-2 w-full rounded-full bg-[#03A0F0]" />
            <div
              className={`h-2 w-full rounded-full ${
                selectModalAction === 'importLeads'
                  ? 'bg-[repeating-linear-gradient(-48deg,_#80838D,_#80838D_1.5px,_transparent_1.5px,_transparent_4.5px)] opacity-30'
                  : 'bg-[#03A0F0]'
              }`}
            />
          </div>

          {selectModalAction === 'importLeads' ? (
            <>
              <div>
                <h6 className="font-medium text-xl">{t.subtitle}</h6>
                <p className="pt-2 text-[#989EA4] text-[10px]">{t.description}</p>
                <p className="text-[#989EA4] text-[10px]">{t.description2}</p>
              </div>

              <div className="w-full">
                <FileDrop
                  fileDropConfig={{
                    onDrop: handleChangeFile,
                    accept: {
                      'text/csv': ['.csv'],
                      'application/vnd.ms-excel': ['.csv'],
                    },
                  }}
                  inputRef={fileInputRef}
                  className={cn(
                    'flex h-[192px] min-h-[192px] w-full min-w-[512px] items-center justify-center rounded-2xl border border-[#00000014] border-dashed px-14 py-8',
                    leadsCsv && '!w-full flex items-start justify-start border-solid p-6',
                  )}
                >
                  {isPending ? (
                    <p className="font-semibold text-primary-800 text-sm">{t.loadingMessage}</p>
                  ) : leadsCsv ? (
                    <div className="flex w-full min-w-[524px] flex-col">
                      <div className="flex w-full items-center justify-between gap-2 border border-[#0000000A] p-3">
                        <span className="text-[#989EA4] text-sm">{leadsCsv.file.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#0000000A] px-2 py-1 text-[#989EA4] text-xs">
                            CSV
                          </span>
                          <span className="rounded bg-[#0000000A] px-2 py-1 text-[#989EA4] text-xs">
                            {leadsCsv.fileSize}
                          </span>
                        </div>
                      </div>
                      <div className="flex w-full items-center justify-center gap-3 pt-2 text-center">
                        <button
                          type="button"
                          className="p-[8.5px] font-semibold text-sky-500 text-xs"
                          onClick={() => {
                            setLeadsCsv(undefined)
                            fileInputRef.current?.click()
                          }}
                        >
                          {t.replace}
                        </button>
                        <button
                          type="button"
                          className="flex items-center gap-2 p-[8.5px] font-semibold text-[#FF0052] text-xs"
                          onClick={(e) => {
                            e.stopPropagation()
                            setLeadsCsv(undefined)
                          }}
                        >
                          {t.remove}
                          <Icons.Delete
                            width={12}
                            height={12}
                            className="pointer-events-none stroke-[#FF0052]"
                          />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="large"
                        className="flex items-center gap-2 bg-[#FAFAFA] shadow-button-shadow"
                      >
                        <Icons.CloudUpload stroke="#1F2123" width={16} height={16} />
                        <p className="font-medium text-sm">{t.dropFile}</p>
                      </Button>
                      <p className="pt-8 text-center text-[#989EA4] text-xs">{t.format}</p>
                      <p className="text-center text-[#989EA4] text-xs">{t.size}</p>
                    </>
                  )}
                </FileDrop>

                <div className="mt-8 flex w-full max-w-[598px] flex-col">
                  <Checkbox
                    id="lgpd-checkbox"
                    label={<p className="font-medium text-black-base text-xs">{t.check}</p>}
                    onCheckedChange={(checked) => setIsChecked(checked)}
                    checkboxClass="rounded-full w-[20px] h-[20px]"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="mb-3 flex w-full flex-col gap-2">
                <div className="flex w-full flex-col gap-2">
                  <Label className="font-semibold text-sm">{tApplyTag.title}</Label>
                  <SelectWithSearch.Assembled
                    items={tagsData.map((tag) => ({
                      id: tag.id,
                      value: tag.name,
                    }))}
                    noItemsLabel={tApplyTag.noItemsLabel}
                    createLabel={tApplyTag.createLabel}
                    selectedItems={selectedTagsList.map(({ id, value }) => ({ id, value }))}
                    onChange={(items) => {
                      const formatted = items.map((item) => {
                        const fullTag = tagsData.find((tag) => tag.id === item.id)
                        return {
                          id: item.id,
                          value: item.value,
                          color: fullTag?.color ?? '#000000',
                        }
                      })
                      setSelectedTagsList(formatted)
                    }}
                    placeholder={tApplyTag.selectPlaceholder}
                    hasError={false}
                    onCreate={onCreateTag}
                  />
                </div>
              </div>
              <div className="mb-3 flex w-full flex-col gap-2">
                <div className="flex w-full flex-col gap-2">
                  <Label className="font-semibold text-sm">{tApplyList.title}</Label>
                  <SelectWithSearch.Assembled
                    items={
                      listsData?.data?.map((list) => ({
                        id: list.id,
                        value: list.name,
                      })) ?? []
                    }
                    noItemsLabel={tApplyList.noItemsLabel}
                    createLabel={tApplyList.createLabel}
                    selectedItems={selectedLists.map(({ id, value }) => ({ id, value }))}
                    onChange={(items) => {
                      const formatted = items
                        .map((item) => {
                          return {
                            id: item.id,
                            value: item.value,
                          }
                        })
                        .filter((_, index) => index < 5)
                      setSelectedLists(formatted)
                    }}
                    placeholder={tApplyList.selectPlaceholder}
                    hasError={false}
                  />
                  {selectedLists.length > 3 && (
                    <p className="text-muted-foreground text-xs">{tApplyList.limit}: 5</p>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="flex w-full justify-end">
            <Button
              type="button"
              size="small"
              onClick={() =>
                selectModalAction === 'importLeads' ? setSelectModalAction('applyTag') : onSubmit()
              }
              isLoading={isPending}
              disabled={!isChecked}
              className="px-[30.5px]"
            >
              {t.save}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
