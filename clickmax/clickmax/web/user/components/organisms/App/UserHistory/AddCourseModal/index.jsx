'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { RadioGroup } from '@/components/molecules'
import { globalActions, globalStore } from '@/store'
import { Button, Label, Modal, Select, Icons } from '@clickmax/ui'
import { useParams } from 'next/navigation'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { useEffect, useState, forwardRef } from 'react'
import { cn } from '@/utils/classnames'
import DatePicker from 'react-datepicker'
import { useTranslations } from 'next-intl'

export default function AddCourseModal () {
  const t = useTranslations('UsersHistory.CreateCourse')
  const { modal: { id }, membersArea: { products, refetch } } = useSnapshot(globalStore)
  const { membersAreaId, clientId } = useParams()
  const [date, setDate] = useState(new Date())
  const [dateOption, setDateOption] = useState(1)

  useEffect(() => {
    membersAreaActions.getAllCourses(membersAreaId)
  }, [refetch])

  const [selectProduct, setSelectProduct] = useState()
  const modalIsOpen = id === Modals.MEMBERS_AREA_ADD_COURSE

  const handleClose = () => {
    globalActions.modal.close()
    setSelectProduct(null)
    setDateOption(1)
    setDate(new Date())
  }

  const onSubmit = async () => {
    const body = {
      memberId: clientId,
      ...(dateOption === 2 && { validUntil: date })
    }

    const response = await membersAreaActions.subscribeMember(selectProduct, body)

    if (response.error) {
      globalActions.toast.open({
        title: t('error'),
        description: t('errorDescription'),
        type: 'error',
      })
      return
    }

    globalActions.toast.open({
      title: t('success'),
      description: t('successDescription'),
      type: 'success',
    })

    handleClose()
  }

  const productsList = products?.data?.map(product => ({
    id: product.id,
    name: product.name,
  }))

  const options = [
    {
      id: 1,
      title: t('noDateLimit'),
    },
    {
      id: 2,
      title: t('validUntil'),
    },
  ]

  const isConfirmDisabled =
  !selectProduct || (dateOption === 2 && !date)

  const CustomDatePicker = forwardRef(({ value, onClick, error }, ref) => (
    <button
      type="button"
      className={cn('flex w-full items-center bg-white justify-between min-w-[336px] max-w-[336px] border border-gray-400 px-6 py-[10px] rounded-3xl gap-6',
        error && 'border-[#ff6964]'
      )}
      onClick={onClick}
      ref={ref}
    >
      {value
        ? (
        <p className="text-sm text-black-base leading-[150%]">{value}</p>
          )
        : (
        <div className="flex gap-5">
          <p className="text-sm pl-[18px] text-black-base leading-[150%]">/</p>
          <p className="text-sm text-black-base leading-[150%]">/</p>
        </div>
          )}
      <Icons.Calendar/>
    </button>
  ))

  CustomDatePicker.displayName = 'CustomDatePicker'

  return (
    <Modal.Root open={modalIsOpen} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => globalActions.modal.close()} />
        <Modal.Content className='flex gap-2 w-full max-w-[400px]'>
          <div className='flex gap-8 w-full justify-center flex-col'>
            <Modal.Title className='text-[22px] text-black-base font-medium leading-[120%] -tracking-[0.48px]'>{t('title')}</Modal.Title>
          <div className='w-[294px] text-center'>
          <p className='text-black-base text-sm'>{t('subtitle')}</p>
          </div>
            <div className='flex flex-col gap-4'>
            <Label className='text-sm font-medium text-black-base'>{t('course')}</Label>
            <Select.Root
              onSelectedItemChange={({ selectedItem }) => { setSelectProduct(selectedItem.id) }}
              items={productsList}
              selectedItem={productsList.find(area => area.id === selectProduct)}
            >
              <div className='relative'>
                <Select.Button
                  className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                  placeholder={t('selectPlaceHolder')}
                >
                  {({ selectedItem, isOpen, placeholder }) => (
                    <>
                      <div className='flex w-full items-center gap-2 truncate'>
                        <p className='cm-select-text-button'>
                          {selectedItem ? selectedItem.name : placeholder}
                        </p>
                      </div>
                      {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                    </>
                  )}
                </Select.Button>
                <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => {
                      return (
                        <li
                          className='cm-select-item truncate py-2 pl-5 pr-4'
                          value={item.name}
                          key={item.id}
                          data-state={
                            highlightedIndex === index ? 'selected' : 'unselected'
                          }
                          {...getItemProps({
                            item: { id: item.id, value: item.name },
                            index,
                          })}
                        >
                          {item.name}
                        </li>
                      )
                    })
                  }
                </Select.List>
              </div>
            </Select.Root>
            <RadioGroup
              optionClass="mb-0 gap-2 pt-4 px-0 rounded-2xl bg-white cursor-pointer"
              itemsClass="items-center justify-center"
              textClass="!text-sm !text-subtitle !text-black-base"
              className="w-full"
              itens={options}
              onChange={(course) => {
                setDateOption(course)
              }}
            />
              <div className="flex w-full">
                  <DatePicker
                    popperClassName="ml-8"
                    dateFormat="dd/MM/yyyy"
                    customInput={
                      <CustomDatePicker />
                    }
                    selected={date}
                    onChange={(date) => {
                      setDate(date)
                    }}
                    minDate={new Date()}
                  />
              </div>
          </div>
          <div className='flex justify-between'>
            <Button variant='solid' className='min-w-[160px]' disabled={isConfirmDisabled} onClick={onSubmit}>{t('confirm')}</Button>
             <Button variant='outlined' className='min-w-[160px]' onClick={handleClose}>{t('cancel')}</Button>
            </div>
          </div>

        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
