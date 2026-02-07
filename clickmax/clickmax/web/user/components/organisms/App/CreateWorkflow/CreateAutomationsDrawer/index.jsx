'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import 'react-datepicker/dist/react-datepicker.css'
import { Label, Button, Input, Icons, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/utils/classnames'
import { Drawers, workflowCategories } from '@/constants'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { WorkflowSchema } from '@/schemas'
import { useErrors } from '@/hooks'
import { useParams, useRouter } from 'next/navigation'
import { drawerActions } from '@/store/ducks/drawer'

export default function CreateAutomationsDrawer () {
  const t = useTranslations('TemplatesWorkflow.Header')
  const tBody = useTranslations('CreateWorkflow.Body')
  const tCategories = useTranslations('CreateWorkflow.Categories')

  const { projectSlug } = useParams()
  const router = useRouter()

  const { drawer: { id } } = useSnapshot(globalStore)
  const { project: { allProjectList }, user } = useSnapshot(globalStore)
  const projectInfo = allProjectList.data?.find(data => projectSlug === data.slug)

  const handleClose = () => drawerActions.close()

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(WorkflowSchema.create),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, error, response } = await globalActions.workflow.create({ projectId: projectInfo.id, ...data })

    if (isSuccess) {
      globalActions.toast.open({
        title: tBody('Toast.title'),
        description: tBody('Toast.description'),
        type: 'success',
      })

      handleClose()
      router.push(`/projects/${projectSlug}/automations/${response.id}/editor`)

      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  return (
    <Sheet
      open={id === Drawers.CREATE_AUTOMATION}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col items-start h-full w-full gap-16 py-8 px-6 bg-white shadow-[0px_0px_32px_0px_rgba(0,0,0,0.16)]'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex w-full items-center gap-4">
              <h1 className='text-black-base text-[22px] leading-[120%] font-semibold -tracking-[0.44px]'>
                {t('title')}
              </h1>
            </div>
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={onSubmit} className='flex flex-col w-full h-full'>
          <div className='flex flex-col w-full h-full overflow-y-auto items-start gap-8 hidden-scroll'>
            <div className='w-full flex flex-col gap-4'>
              <Label >{tBody('nameLabel')}</Label>
              <Input.Field placeholder={tBody('namePlaceholder')} {...register('name')} error={'name' in errors} />
            </div>
            {user.profile?.template && (
              <div className='w-full flex flex-col gap-4 mt-6'>
                <Label>{tBody('category')}</Label>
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
                      placeholder={tBody('categoryPlaceholder')}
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
                    <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0 fixed">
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
            )}
          </div>

          <div className='flex flex-col w-full items-center gap-4 pt-9'>
            <Button
              className='min-w-[286px]'
            >
              <span
                className='text-white text-center text-sm font-semibold leading-[120%]'
              >
                {tBody('create')}
              </span>
            </Button>

            <Button
              variant='outlined'
              className='ring-0 text-primary-800'
            >
              <span
                className='text-primary-800 text-center text-[13px] font-semibold leading-[120%]'
              >
                {tBody('cancel')}
              </span>
            </Button>
          </div>
        </form>

      </SheetContent>
    </Sheet>
  )
}
