import useErrors from '@/hooks/useErrors'
import LeadSchema from '@/schemas/lead'
import { globalActions } from '@/store'
import { leadsStore } from '@/store/ducks/leads'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'

const columns = ['email', 'name', 'telephone', 'date']

export function useImportLeads ({ onClose }) {
  const t = useTranslations('Leads.ImportLeads')
  const t2 = useTranslations('Leads.ImportLeads.ToastUpload')

  const [leadsCsv, setLeadsCsv] = useState(null)
  const [isInvalidField, setIsInvalidField] = useState(false)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { import: importData } = useSnapshot(leadsStore)

  const {
    handleSubmit,
    setValue,
    watch,
    formState,
  } = useForm({
    resolver: zodResolver(LeadSchema.importLeads),
    mode: 'all',
    defaultValues: { isFile: false, terms: false, tagIds: [] }
  })

  const resetFile = () => {
    setLeadsCsv(null)
    setValue('isFile', false)
    setValue('tagIds', [])
    globalActions.leads.resetImport()
  }

  const close = () => {
    setIsInvalidField(false)
    resetFile()
    onClose()
  }

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, error } = await globalActions.leads.import(leadsCsv, data.tagIds)

    if (error && error.code === 'CSV_RECORD_INCONSISTENT_COLUMNS') {
      close()
      return globalActions.toast.open({
        type: 'error',
        title: undefined,
        description: t2('descriptionError'),
      })
    }

    if (error?.message.includes('Invalid columns')) {
      setIsInvalidField(true)
      return globalActions.toast.open({
        type: 'error',
        title: undefined,
        description: t('invalidColumns'),
      })
    }

    if (!isSuccess) {
      return globalActions.toast.open({
        type: 'error',
        title: undefined,
        description: getMessage(error?.code, error?.field),
      })
    }

    globalActions.toast.open({
      title: t2('title'),
      description: t2('description'),
      type: 'success',
    })
  })

  const fileDropConfig = useMemo(
    () => ({
      onDrop: (files) => {
        const file = files[0]

        setValue('isFile', true)
        setIsInvalidField(false)
        globalActions.leads.resetImport()
        const fileBlob = new Blob([file], { type: file.type })
        setLeadsCsv(fileBlob)
      },
      accept: { 'file/*': ['.csv'] },
    }),
    [setValue],
  )

  const isTermsChecked = watch('terms')
  const onTermsChecked = checked => setValue('terms', checked)

  const tagIds = watch('tagIds')
  const onTagsChanged = tagIds => setValue('tagIds', tagIds)
  const onRemoveTag = tagId => onTagsChanged(tagIds.filter(id => id !== tagId))
  const onSelectTag = (tagId) => {
    if (!tagId) return

    if (tagIds.includes(tagId)) return onRemoveTag(tagId)

    onTagsChanged([...tagIds, tagId])
  }

  return {
    importData,
    leadsCsv,
    fileDropConfig,
    tagIds,
    onSelectTag,
    onRemoveTag,
    onTermsChecked,
    columns,
    isInvalidField,
    formState,
    disableSubmit: !isTermsChecked || !leadsCsv || importData.isLoading || !!importData.response.metrics,
    resetFile,
    close,
    onSubmit,
  }
}
