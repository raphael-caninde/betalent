'use client'

import { Button, Icons as IconsDS, Input } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'

import { Checkbox, PopoverPortal, Icons } from '@/components/atoms'
import { RadioGroup } from '@/components/molecules'
import { modalActions } from '@/store/ducks/modal'
import { cn } from '@/utils/classnames'
import { Drawers } from '@/constants'

export default function MessageBody () {
  const t = useTranslations('CreateMessage.Body')
  const tFilters = useTranslations('Automations.Filters')
  const tBody = useTranslations('Automations.Body')
  const { projectSlug } = useParams()

  const [isPageTypeArrowIconUp, setIsPageTypeArrowIconUp] = useState(false)
  const [selectedPageTypeFilters, setSelectedPageTypeFilters] = useState([])
  const [selectedOrder, setSelectedOrder] = useState('recent')
  const [isOrderArrowIconUp, setIsOrderArrowIconUp] = useState(false)

  function togglePageTypeArrowIconState () {
    setIsPageTypeArrowIconUp(prevState => !prevState)
  }

  const pageTypeFilters = [
    {
      id: 'support',
      name: t('PageType.support'),
    },
    {
      id: 'launch',
      name: t('PageType.launch'),
    },
    {
      id: 'offer',
      name: t('PageType.offer'),
    },
    {
      id: 'engagement',
      name: t('PageType.engagement'),
    },
    {
      id: 'invites',
      name: t('PageType.invites'),
    },
  ]

  const orders = [
    {
      id: 'recent',
      title: tFilters('recents'),
    },
    {
      id: 'asc',
      title: tFilters('nameAz'),
    },
    {
      id: 'desc',
      title: tFilters('nameZa'),
    },
  ]

  function handleSelectFilters (selectFiltersFunction, filter) {
    selectFiltersFunction(prevFilters =>
      prevFilters.some(({ id }) => id === filter.id)
        ? prevFilters.filter(({ id }) => id !== filter.id)
        : [...prevFilters, filter]
    )
  }

  function handleSelectPageTypeFilter (filter) {
    handleSelectFilters(setSelectedPageTypeFilters, filter)
  }

  function toggleOrderArrowIconState () {
    setIsOrderArrowIconUp(prevState => !prevState)
  }

  const messagesModel = []

  return (
    <div className='hidden w-full pt-8'>
      <hr/>

      <p className='text-[25px] font-semibold text-black-base pt-4'>{t('messageModel')}</p>
      <div className='flex h-[42px] items-center gap-8 self-stretch py-12 px-6'>
        <PopoverPortal
          customPopoverClass='mt-4 ml-5 rounded-2xl flex h-auto min-w-[343px] max-w-[343px] cursor-pointer'
          closeOnSelect={false}
          customBoxItemsClass='flex max-h-[410px] w-full h-auto rounded-2xl overflow-none shadow-box-shadow cursor-pointer'
          toggleArrowIconState={togglePageTypeArrowIconState}
          options={
            <ul className="flex flex-col w-full items-start rounded-2xl bg-white shadow-box-shadow">
              {pageTypeFilters.map(filter => (
                <li
                  key={filter.id}
                  onClick={() => handleSelectPageTypeFilter(filter)}
                  className="flex h-14 py-4 px-5 items-center gap-6 self-stretch rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                >
                  <Checkbox
                    checked={selectedPageTypeFilters.some(selectedPageTypeFilter => selectedPageTypeFilter.name === filter.name)}
                    checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                  />

                  <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                    {filter.name}
                  </span>
                </li>
              ))}
            </ul>
          }
        >
          <Button
            type='button'
            className={cn('flex items-center justify-center gap-4 h-[42px] w-auto py-3 px-6 rounded-[32px] border border-gray-200 hover:border-gray-400 bg-white shadow-box-shadow',
              selectedPageTypeFilters.length > 0 && 'min-w-[242px] max-w-[242px] bg-black-base hover:bg-gray-900'
            )}
          >
            <span
              className={cn('text-black-base text-base font-semibold leading-[140%] whitespace-nowrap',
                selectedPageTypeFilters.length > 0 && 'text-white'
              )}
            >
              {selectedPageTypeFilters.length > 0
                ? selectedPageTypeFilters[0].name
                : tBody('allAutomations')}
            </span>

            {selectedPageTypeFilters.length > 1 && (
              <div className='flex w-[22px] py-[1px] px-1 items-center rounded-md bg-gray-800'>
                <span className='text-white text-center text-xs font-medium leading-[150%]'>
                  {`+${selectedPageTypeFilters.length - 1}`}
                </span>
              </div>
            )}

            {isPageTypeArrowIconUp
              ? <IconsDS.UpArrow
                className={cn('stroke-gray-500',
                  selectedPageTypeFilters.length > 0 && 'stroke-gray-300'
                )}
              />
              : <IconsDS.ArrowDown
                className={cn('stroke-gray-500',
                  selectedPageTypeFilters.length > 0 && 'stroke-gray-300'
                )}
              />
            }
          </Button>
        </PopoverPortal>

        <span className='w-[1px] h-10 bg-gray-300' />

        <div className='flex items-center gap-4 flex-1'>
          <div className='relative flex h-10 w-full px-4 items-center gap-4 rounded-[32px] border border-gray-300 bg-white'>
            <Input.Adornment className="flex items-center justify-center w-6 h-6 border-none bg-transparent">
              <IconsDS.Search
                width={24}
                height={24}
                className='shrink-0 stroke-black-base'
              />
            </Input.Adornment>

            <div className="flex w-full items-center gap-2">
              <Input.Field
                onChange={value => console.log(value)}
                placeholder={'Busque por nome da automação'}
                className="shadow-none ring-0 p-0 placeholder:text-gray-500 placeholder:text-[13px] placeholder:font-semibold placeholder:leading-[120%]"
              />
            </div>
          </div>

          <Button
            type='button'
            className={'flex h-10 w-auto py-[10px] px-[14px] items-center justify-center gap-2 rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'}
            onClick={() => modalActions.open({ id: Drawers.MESSAGE_FILTERS })}
          >
            <IconsDS.Filters width={20} height={20} className='stroke-black-base' />

            <span className='text-black-base text-sm font-semibold leading-[120%]'>
              {tFilters('filter')}
            </span>
          </Button>

          <PopoverPortal
            customPopoverClass='mt-4 mr-10 rounded-2xl'
            customBoxItemsClass='max-h-[232px]'
            toggleArrowIconState={toggleOrderArrowIconState}
            options={
              <RadioGroup
                optionClass="mb-0 gap-2 p-4 rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                itemsClass="items-center justify-center"
                textClass="!text-sm !text-subtitle"
                itens={orders}
                value={selectedOrder}
                onChange={value => setSelectedOrder(value)}
                className="w-full gap-0"
              />
            }
          >
            <Button
              type='button'
              className={'flex items-center justify-center h-[42px] w-auto gap-2 py-[10px] px-[14px] rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'}
            >
              <Icons.OrderArrows width={20} height={20} className='stroke-black-base' />

              <span className='text-black-base text-sm font-semibold leading-[120%]'>
                {tFilters('order')}
              </span>

              {isOrderArrowIconUp
                ? <IconsDS.UpArrow className='stroke-gray-500' />
                : <IconsDS.ArrowDown className='stroke-gray-500' />}
            </Button>
          </PopoverPortal>
        </div>
      </div>

      <div className='w-full flex flex-wrap gap-5'>
        {messagesModel.map((message, index) => (
          <div key={index} className='w-full max-w-[304px] min-h-[340px] bg-white rounded-2xl p-6 flex flex-col justify-between'>
            <div className='w-full flex flex-col gap-4'>
              <div className='w-full flex gap-[14px]'>
                {message.icon}
              </div>
              <p className='text-lg font-semibold text-black-base'>{message.title}</p>
            </div>
            <div className='w-full flex flex-col gap-7 items-start'>
              <p className='text-sm font-semibold text-black-base'>
                {message.description}
              </p>
              <button className="rounded-full bg-white text-black px-10 py-3 flex items-center justify-center border-2 border-black">
                <Link href={`/projects/${projectSlug}/automations/templates/create`} className='text-xs font-medium text-black'>
                  {tFilters('select')}
                </Link>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
