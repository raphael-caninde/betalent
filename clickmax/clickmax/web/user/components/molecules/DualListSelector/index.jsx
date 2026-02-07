'use client'
import { useState, useRef, useEffect } from 'react'
import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'

export default function DualListSelector ({ className, onSelect, onRemove, avaliableTags, selectedTags }) {
  const t = useTranslations('Leads.OrganizeColumns.kanbanSettings')
  const [scrollAvaliable, setScrollAvaliable] = useState(false)
  const [scrollSelected, setScrollSelected] = useState(false)
  const avaliableRef = useRef(null)
  const selectedRef = useRef(null)

  const checkScroll = (ref, setScrollState) => {
    if (ref.current) {
      const hasScroll = ref.current.scrollHeight > ref.current.clientHeight
      setScrollState(hasScroll)
    }
  }

  useEffect(() => {
    checkScroll(avaliableRef, setScrollAvaliable)
    checkScroll(selectedRef, setScrollSelected)
  }, [avaliableTags, selectedTags])

  return (
    <div className="flex gap-8">
      <div className='flex flex-col gap-4 w-full h-full relative'>
        <span className='text-sm text-base-black font-medium'>{t('available')}</span>
        <div className={cn('border border-[#D7DDE6] rounded-2xl px-2 pt-2 min-w-[188px] h-[343px] relative', className)}>
          {scrollAvaliable && <Icons.PointerUp className='absolute right-[-16.5px] top-0 z-10' />}
          <div ref={avaliableRef} className={cn('absolute top-0 left-0 right-[-18px] bottom-0 overflow-y-auto list-scroll py-4 pl-4 pr-5',
            { 'pr-8': !scrollAvaliable })}>
            <div className="flex flex-col gap-4">
              {avaliableTags?.length > 0 &&
                (
                  avaliableTags.map(item => (
                  <div key={item.id} className="flex justify-between">
                    <p className='text-sm text-base-black font-semibold leading-[16.8px] truncate max-w-[200px]'>{item.name}</p>
                    <button onClick={() => onSelect(item)}>
                      <Icons.PlusList />
                    </button>
                  </div>
                  ))
                )
               }
            </div>
          </div>
          {scrollAvaliable && <Icons.PointerDown className='absolute right-[-16.5px] bottom-0 z-10' />}
          {(avaliableTags?.length === 0 || !avaliableTags) && (selectedTags?.length === 0 || !selectedTags) &&
                (
                  <div className='flex justify-center items-center h-full'>
                    <span className='text-sm font-semibold text-base-black text-center max-w-[227px]'>{t('empty')}</span>
                  </div>
                )
               }
        </div>
      </div>
      <div className='flex flex-col gap-4 w-full h-full relative'>
        <span className='text-sm text-base-black font-medium'>{t('selected')}</span>
        <div className={cn('border border-[#D7DDE6] rounded-2xl px-2 pt-2 min-w-[188px] h-[343px] relative', className)}>
          {scrollSelected && <Icons.PointerUp className='absolute right-[-16.5px] top-0 z-10' />}
          <div ref={selectedRef} className={cn('absolute top-0 left-0 right-[-18px] bottom-0 overflow-y-auto list-scroll py-4 pl-4 pr-5',
            { 'pr-8': !scrollSelected })}>
            <div className="flex flex-col gap-4">
              {selectedTags?.length > 0 &&
                (
                  selectedTags.map(item => (
                  <div key={item.id} className="flex justify-between">
                    <p className='text-sm text-base-black font-semibold leading-[16.8px] truncate max-w-[200px]'>{item.name}</p>
                    <button onClick={() => onRemove(item)}>
                      <Icons.Remove />
                    </button>
                  </div>
                  ))
                )
               }
            </div>
          </div>
          {scrollSelected && <Icons.PointerDown className='absolute right-[-16.5px] bottom-0 z-10' />}
        </div>
      </div>
    </div>
  )
}
