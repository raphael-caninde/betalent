import { Checkbox, Icons } from '@/components/atoms'
import { Chip } from '@/components/atoms/Chip'
import { FileDrop } from '@/components/molecules'
import { tagsStore } from '@/store/ducks/tags'
import { cn } from '@/utils/classnames'
import { Select, Icons as IconsUI } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useMemo } from 'react'
import { useSnapshot } from 'valtio'

export function ImportLeads (props) {
  const {
    importData: { isLoading, error, response },
    leadsCsv,
    fileDropConfig,
    isInvalidField,
    formState: { errors },
    columns,
    onTermsChecked,
    tagIds,
    onRemoveTag,
    onSelectTag,
  } = props

  const validationErrors = response?.validationErrors ?? []
  const metrics = response?.metrics

  const { listAll: { data: tagsList = [] } } = useSnapshot(tagsStore)
  const selectedTags = useMemo(
    () => tagsList.filter(tag => tagIds.includes(tag.id)),
    [tagsList, tagIds]
  )

  const t = useTranslations('Leads.ImportLeads')
  const tValidations = useTranslations('Leads.ImportLeads.validationErros')

  if (metrics) {
    const { total, success, tagsApplied, failedWithDuplicatedEmail } = metrics
    let failed = total - success

    if (isNaN(failed)) failed = 0

    return (
      <>
        <div className="flex flex-col p-4 pt-2 rounded-md bg-gray-50">
          <p className="text-neutral-950 pb-4 text-lg font-semibold">{tValidations('metrics')}</p>

          <p className="text-neutral-950 font-semibold">{tValidations('total')}: {total}</p>
          <p className="text-green-800 font-semibold">{tValidations('success')}: {success}</p>
          <p className="text-green-800 font-semibold">{tValidations('tagsApplied')}: {tagsApplied}</p>
          <p className="text-red-700 font-semibold">{tValidations('duplicates')}: {failedWithDuplicatedEmail}</p>
          <p className="text-red-700 font-semibold">{tValidations('failed')}: {failed}</p>
        </div>

      {validationErrors.length > 0 && (
        <div className="bg-red-100 p-4 rounded-md mt-4">
          <h3 className="text-red-800 font-semibold">{tValidations('title')}</h3>
          <ul className="list-disc pl-5 max-h-96 overflow-y-auto">
            {validationErrors.map(({ errorMessage, line }, index) => {
              const column = columns.find(col => errorMessage.includes(col))
              const message = column ? tValidations(column) : errorMessage

              return (
                <li key={index} className="text-red-700">
                  {tValidations('line')} {line}: {message}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </>
    )
  }

  function renderFileDropContent () {
    if (isLoading) { return <p className='text-sm font-semibold text-primary-800'>{t('loadingMessage')}</p> }

    if (!leadsCsv) {
      return (
        <>
          <Icons.File className='stroke-primary-800 mx-auto' />
          <p className='text-sm font-semibold text-blue pt-6 text-center'>{t('dropFile')}</p>
          <p className='text-sm text-center pt-8'>{t('size')}</p>
        </>
      )
    }

    return (
      <>
        <Icons.File className='stroke-green-900 mx-auto' />
        <p className={cn('text-[#3A9020] text-sm font-semibold text-center pt-6', error && 'text-red-600')}>
          {t(isInvalidField ? 'invalidColumns' : 'attachedSuccessfully')}
        </p>
      </>
    )
  }

  return (
    <>
      <div className='w-full flex flex-col gap-5'>
        <FileDrop
          fileDropConfig={fileDropConfig}
          className={cn(
            'w-full max-w-[424px] min-h-[192px] h-[192px] py-8 px-14 bg-[#F8F9FA] flex justify-center items-center rounded-2xl',
            leadsCsv && 'bg-[#E7F7E1] flex justify-center items-center',
            (isInvalidField || 'isFile' in errors || error) && 'border border-red-500 bg-red-200',
          )}
        >
          {renderFileDropContent()}
        </FileDrop>

        <ol className='list-decimal ml-6 flex flex-col gap-2 mt-8'>
          <li className='text-sm text-black-base'>{t('required1')}</li>
          <li className='text-sm text-black-base'>{t('required2')} <span className='font-bold'>{t('item2')}</span></li>
          <li className='text-sm text-black-base'>{t('required3')} <span className='font-bold'>{t('dateFormat')}</span></li>
        </ol>

        <label
          id='selectTagsLabel'
          htmlFor='selectTags'
          className='text-black-base text-sm'
        >
          {t('tagsLabel')}
        </label>

        <Select.Root
          id='selectTags'
          onSelectedItemChange={({ selectedItem }) => onSelectTag(selectedItem.id)}
          selectedItem={selectedTags}
          items={tagsList}
        >
          <div className='relative'>
            <Select.Button
              className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
              hasError={'tagIds' in errors}
            >
              {({ selectedItem, isOpen, placeholder }) => (
                <>
                  <div className='flex w-full items-center gap-2 truncate'>
                    <p className='cm-select-text-button'>
                      {selectedItem.length > 0 ? selectedItem.map(item => item.name).join(', ') : placeholder}
                    </p>
                  </div>
                  {isOpen ? <IconsUI.UpArrow /> : <IconsUI.ArrowDown />}
                </>
              )}
            </Select.Button>
            <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
              {({ items, getItemProps }) =>
                items.map(({ id, name }, index) => (
                  <li
                    key={id}
                    value={name}
                    data-state={tagIds.includes(id) ? 'selected' : 'unselected'}
                    className='cm-select-item truncate py-2 pl-5 pr-4'
                    {...getItemProps({ item: { id, value: name }, index })}
                  >
                    {name}
                  </li>
                ))
              }
            </Select.List>
          </div>
        </Select.Root>

        <div className='flex flex-col gap-2'>
          <p className='text-xs text-gray-900'>
            {t('tagsHelp')}
            <Link href='/leads/tags' className='ml-1 hover:underline text-primary-800'>{t('addTagLink')}</Link>
          </p>

          <div className='flex gap-2 flex-wrap'>
            {selectedTags.map(({ id, name, color }) => (
              <Chip
                key={id}
                badgeColor={`#${color}`}
                onDelete={() => onRemoveTag(id)}
                size="small"
              >
                {name}
              </Chip>
            ))}
          </div>
        </div>

        <div className='w-full max-w-[598px] flex flex-col mt-5'>
          <div className='w-full flex items-center gap-[14px]'>
            <Checkbox
              label={<p className='text-sm font-medium text-black-base max-w-[390px]'>{t('check')}</p>}
              onCheckedChange={onTermsChecked}
            />
          </div>
        </div>
      </div>
    </>
  )
}
