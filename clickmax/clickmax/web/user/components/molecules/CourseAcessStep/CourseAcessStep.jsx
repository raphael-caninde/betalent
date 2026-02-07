'use client'

import { cn } from '@/utils/classnames'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { useFormContext } from 'react-hook-form'
import { useTranslations } from 'next-intl'
import { Label, Select, Icons as IconsDs } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { productActions } from '@/store/ducks/product'
import { useEffect } from 'react'
export const CourseAcessStep = () => {
  const t = useTranslations('CreateCourseMembersArea.CourseInformationStep')
  const { product } = useSnapshot(globalStore)

  const { watch, setValue, clearErrors, formState: { errors } } = useFormContext()

  useEffect(() => {
    productActions.listAll()
  }, [])

  const productsList = Array.isArray(product?.listAll?.data)
    ? product.listAll.data.map(product => ({
      id: product.id,
      value: product.name,
    }))
    : []

  const {
    courseAccess: { releaseAt, products },
  } = watch()

  const productsError = errors.courseAccess?.products

  const selectedProducts = Array.isArray(products)
    ? products.filter(product => productsList.some(p => p.id === product.id))
    : []

  return (
    <div className="flex flex-col w-full gap-8">
       <div className='flex flex-col gap-4'>
       <Label htmlFor="name" className="font-medium">
          {t('products')}
        </Label>
          <Select.Root
              items={productsList.filter(product => !products?.some(p => p.id === product.id))}
              onSelectedItemChange={({ selectedItem }) => {
                const currentProducts = Array.isArray(products) ? products : []
                setValue('courseAccess.products', [...currentProducts, selectedItem])
                clearErrors('courseAccess.products')
              }}
            >
              <div className='relative w-full max-w-[556px]'>
                <Select.Button
                  className={cn('bg-white border border-gray-400 rounded-3xl py-[11px] px-6 items-center', (!products || products.length === 0) && 'cursor-not-allowed hover:border-gray-400', productsError && 'border-red-500')}
                  placeholder={t('productsPlaceholder')}
                >
                  {({ selectedItem, items, isOpen, placeholder }) => (
                    <>
                      <div className='flex w-full items-center gap-2 truncate'>
                        <p className='cm-select-text-button'>
                          {selectedItem ? selectedItem.value : placeholder}
                        </p>
                      </div>
                      {(isOpen && items.length > 0) ? <IconsDs.UpArrow /> : <IconsDs.ArrowDown />}
                    </>
                  )}
                </Select.Button>
                <Select.List className={cn('absolute mt-[8px] max-h-[232px] rounded-3xl border border-gray-400 bg-white p-0 transition-all')}>
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => {
                      return (
                        <li
                          className='cm-select-item truncate px-4 py-6'
                          value={item.value}
                          key={item.id}
                          data-state={
                            highlightedIndex === index ? 'selected' : 'unselected'
                          }
                          {...getItemProps({
                            item: { id: item.id, value: item.value },
                            index,
                          })}
                        >
                          {item.value}
                        </li>
                      )
                    })
                  }
                </Select.List>
              </div>
            </Select.Root>

          <div className="flex flex-wrap gap-2 mt-2">
            {selectedProducts.map(product => (
              <div
                key={product.id}
                className='bg-details-hover2 rounded-[32px] px-4 py-[7px] max-w-max text-subtitle text-sm font-medium flex items-center gap-3'
              >
                {product.value}
                <button
                  type="button"
                  onClick={() => {
                    const newProducts = products.filter(p => p.id !== product.id)
                    setValue('courseAccess.products', newProducts)
                  }}
                >
                  <IconsDs.Close className="w-2 h-2" />
                </button>
              </div>
            ))}
          </div>
       </div>
      <div className="flex flex-col gap-4">
        <Label htmlFor="name" className="font-medium">
          {t('releasedAtLabel')}
        </Label>
        <DatePicker
          dateFormat="dd/MM/yyyy"
          className={cn(
            'flex w-full items-center justify-between border px-6 py-[11px] rounded-3xl gap-6'
          )}
          selected={releaseAt}
          onChange={(date) => {
            setValue('courseAccess.releaseAt', date)
            clearErrors('courseAccess.releaseAt')
          }}
        />

      </div>
    </div>
  )
}
