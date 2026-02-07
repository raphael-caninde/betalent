'use client'

import {
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { globalStore, globalActions } from '@/store'
import { Button, Icons, Label, Select } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProductSchema } from '@/schemas'

import { useSnapshot } from 'valtio'

import { membersAreaActions } from '@/store/ducks/membersArea'

export default function MembersAreaInternContent ({ handleClose, name }) {
  const t = useTranslations('EditProduct.FilesDrawer')

  const { productId } = useParams()
  const [selectMemberArea, setSelectMemberArea] = useState()
  const [selectCourse, setSelectCourse] = useState([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const {
    membersArea: { show, products }
  } = useSnapshot(globalStore)

  useEffect(() => {
    membersAreaActions.show()
  }, [])

  useEffect(() => {
    if (selectMemberArea) {
      membersAreaActions.getAllCourses(selectMemberArea)
    }
  }, [selectMemberArea])

  const {
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.membersAreaIntern),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const response = await membersAreaActions.editProducts({ courseIds: data.courseIds, productId, productName: name })

    if (response.isSuccess) {
      globalActions.toast.open({
        title: t('membersAreaInternToast.titleSuccess'),
        description: t('membersAreaInternToast.descriptionSuccess'),
        type: 'success',
      })
      handleClose()
      return
    }

    globalActions.toast.open({
      title: t('membersAreaInternToast.titleError'),
      description: t('membersAreaInternToast.descriptionError'),
      type: 'error',
    })
  })

  const areas = show?.data?.length > 0
    ? show?.data.map(area => ({ id: area.id, name: area.name }))
    : []

  const courses = products?.data?.length > 0
    ? products?.data.map(course => ({ id: course.id, name: course.name }))
    : []

  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const onSelectCourses = (selectedItem) => {
    const isSelected = selectCourse.find(course => course.id === selectedItem.id)
    const updatedCourses = isSelected ? selectCourse.filter(course => course.id !== selectedItem.id) : [...selectCourse, selectedItem]
    setSelectCourse(updatedCourses)
    setValue('courseIds', updatedCourses.map(course => course.id))
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col h-full justify-between">
      <div className="flex flex-col justify-between relative">
        <SheetHeader className="pb-10">
          <SheetTitle>{t('MembersArea.title')}</SheetTitle>
        </SheetHeader>
      <div className='flex flex-col gap-4'>
      <div className='w-full flex flex-col gap-4'>
          <div className='flex flex-col gap-4'>
            <Label className='text-sm font-medium text-black-base'>{t('MembersArea.areaIntern')}</Label>
            <Select.Root
              onSelectedItemChange={({ selectedItem }) => { setSelectMemberArea(selectedItem.id) }}
              items={areas}
              selectedItem={areas.find(area => area.id === selectMemberArea)}
            >
              <div className='relative'>
                <Select.Button
                  className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                  placeholder={t('MembersArea.select')}
                  hasError={'platform' in errors}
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
          </div>
        </div>
       { selectMemberArea && (
         <div className='w-full flex flex-col gap-4'>
         <div className='flex flex-col gap-4'>
           <Label className='text-sm font-medium text-black-base'>{t('MembersArea.course')}</Label>
           <Select.Root
              onSelectedItemChange={({ selectedItem }) => onSelectCourses(selectedItem)}
             items={courses}
             selectedItem={selectCourse}
             isOpen={isDropdownOpen}
             onOpenChange={setIsDropdownOpen}
           >
             <div className='relative' ref={menuRef}>
               <Select.Button
                 className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                 placeholder={t('MembersArea.select')}
                 hasError={'course' in errors}
                 onClick={() => setIsDropdownOpen(!isDropdownOpen)}
               >
                 {({ isOpen, placeholder }) => (
                   <>
                     <div className='flex w-full items-center gap-2 truncate'>
                       <p className='cm-select-text-button'>
                       {selectCourse.length > 0
                         ? selectCourse.map(course => course.name).join(', ')
                         : placeholder}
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
            </div>
     <div className="flex flex-wrap gap-4">
        {selectCourse?.map(course => (
            <div
            key={course.id}
            className="bg-gray-200 rounded-md px-2 py-1 flex items-center justify-between"
            >
            <span className='text-[12px] font-medium uppercase'>{course.name}</span>
            <div
                className="cursor-pointer ml-2"
                onClick={() => onSelectCourses(course)}
            >
                <Icons.Close width={8} height={8} />
            </div>
            </div>
        ))}
        </div>
    </div>
       )}
      </div>
      </div>
      <SheetFooter
        className={cn(
          'sm:flex-col sm:items-center sm:justify-center gap-4'
        )}
      >
        <Button type="submit" disabled={selectCourse.length === 0} isLoading={show?.isLoading} className="min-w-[286px] py-4 px-6" >
          {t('save')}
        </Button>
        <Button
          type="button"
          variant='outlined'
          onClick={handleClose}
          className="min-w-[286px] ring-0 text-primary-800"
        >
          {t('close')}
        </Button>
      </SheetFooter>
    </form>
  )
}
