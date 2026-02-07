'use client'

import {
  Icons,
  Label,
  Switch,
  Typography,
  URLInput,
} from '@/components/atoms'
import { ElevioCategories, Modals } from '@/constants'
import { FunnelSchema } from '@/schemas'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParams, useRouter as useNextRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { formatPath } from '@/utils/formatters'
import funnelTypes from '@clickmax/config/funnelTypes'
import { useErrors } from '@/hooks'
import { useTranslations } from 'next-intl'
import { ElevioModal } from '@/components/molecules'
import ExceededModal from '../../ExceededModal'
import { Button, Input, SectionBox, Select, TextArea } from '@clickmax/ui'
import Link from 'next/link'
import { cn } from '@/utils/classnames'

const FunnelCategorys = [
  'basic',
  'premium'
]

export default function Body () {
  const t = useTranslations('CreateFunnel.Data')
  const t2 = useTranslations('FunnelTypes')
  const t3 = useTranslations('SchemaErrors')

  const router = useNextRouter()
  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { filter, user } = useSnapshot(globalStore)

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
    watch,
    setError,
  } = useForm({
    resolver: zodResolver(FunnelSchema.create),
    mode: 'all',
    defaultValues: {
      active: true,
    }
  })

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)

    setValue('path', inputPathFormatted)
  }

  const onSubmit = handleSubmit(async (data) => {
    if (user.profile?.template && !data.type) {
      setError('type', { message: t('error') })
      return
    }

    const queryParams = new URLSearchParams(
      typeof window === 'undefined' ? null : window.location.search
    )

    const templateId = queryParams.get('id')

    const { isSuccess, response, error } = await globalActions.funnel.create({
      projectSlug,
      templateId,
      ...data,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/funnels/${response.path}/editor`)
      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Funnels', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  useEffect(() => {
    ; (async () => {
      const { response } = await globalActions.filter.getDomains({
        projectSlug,
      })

      if (response.length === 1) {
        setValue('domainId', response[0].value)
      }
    })()
  }, [])

  const selectedDomain = watch('domainId')
  const statusChecked = watch('active')

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <SectionBox.Assembled title={t('title')} subtitle={t('description')} >
        <div className='w-full'>
          <Label>{t('nameLabel')}</Label>
          <Input.Field
            placeholder={t('namePlaceholder')}
            error={'name' in errors}
            onChange={(e) => {
              setValue('name', e.target.value)
              handleInputPathChange(e)
              globalActions.funnel.setCreating()
            }}
          />

          <Label className='mt-6'>{t('descriptionLabel')}</Label>
          <TextArea
            {...register('description')}
            placeholder={t('descriptionLabel')}
            className='min-h-[104px]'
            onValueChange={() => {
              globalActions.funnel.setCreating()
            }}
          />

          {user.profile?.template && (
            <>
              <div className='w-full'>
                <Label className='mt-6'>{t('category')}</Label>
                <Select.Root
                  items={FunnelCategorys.map(value => ({
                    name: t2(value),
                    value,
                  }))}
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('category', selectedItem.value)
                  }}
                >
                  <div className="relative menu-scroll w-full">
                    <Select.Button
                      placeholder={t('categoryPlaceholder')}
                      hasError={'category' in errors}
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
              <div className='w-full'>
                <Label className='mt-6'>{t('type')}</Label>
                <Select.Root
                  items={Object.entries(funnelTypes).map(([key]) => ({
                    name: t2(key),
                    value: key,
                  }))}
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('type', selectedItem.value)
                  }}
                >
                  <div className="relative menu-scroll w-full">
                    <Select.Button
                      placeholder={t('typePlaceholder')}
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
            </>
          )}
        </div>
      </SectionBox.Assembled>
      <SectionBox.Assembled title={t('url')} subtitle={t('urlDescription')} >
        <div className='w-full'>
          <Label>{t('domainLabel')}</Label>
          <Select.Root
            items={filter.domains}
            onSelectedItemChange={({ selectedItem }) => {
              setValue('domainId', selectedItem.value)
            }}
          >
            <div className="relative menu-scroll w-full">
              <Select.Button
                placeholder={t('domainPlaceholder')}
                hasError={'domainId' in errors}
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
          {filter.domains?.length === 0 && (
            <span className='flex gap-1 pt-1'>
              <Icons.ExclamationCircle
                width={16}
                height={16}
                className='transition-colors stroke-[#7A8696]'
              />
              <Typography.Body size='xs' className='font-semibold'>
                {t('domainInfo')}
              </Typography.Body>
            </span>
          )}

          <Label className='mt-6'>{t('pathLabel')}</Label>
          <URLInput
            {...register('path')}
            error={errors.path && t3(errors.path?.message)}
            className='rounded-2xl rounded-l-none shadow-none'
            id='path'
            onChange={() => {
              globalActions.funnel.setCreating()
            }}
            placeholder={t('pathPlaceholder')}
            leftItem={
              <p className='bg-details-hover2 py-3 px-4 min-w-max border borders-solid border-details-outline border-r-0 rounded-2xl rounded-r-none text-subtitle font-medium text-base'>
                {
                  filter.domains.find(({ value }) => selectedDomain === value)
                    ?.originalName
                }
                /
              </p>
            }
          />
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={t('status')} subtitle={t('statusDescription')} >
        <div className='w-full'>
          <div className='flex gap-2 items-center'>
            <Switch
              enabled={statusChecked}
              onChange={(value) => {
                setValue('active', value)
                globalActions.funnel.setCreating()
              }}
            />

            <div>
              <p className='text-sm font-medium text-heading'>
                {statusChecked ? t('active') : t('inactive')}
              </p>
            </div>
          </div>
        </div>
      </SectionBox.Assembled>

      <div className='w-full flex justify-end gap-2 items-center'>
        <Button asChild variant='outlined' size='large' className="min-w-[166px] ring-0 text-primary-800">
          <Link href={`/projects/${projectSlug}/funnels`}>
            {t('cancel')}
          </Link>
        </Button>
        <Button
          type='submit'
          className="btn-primary min-w-[266px]"
        >
          {t('create')}
        </Button>
      </div>

      <ElevioModal category='Funil' categoryId={ElevioCategories.FUNNEL} />
      <ExceededModal />
    </form>
  )
}
