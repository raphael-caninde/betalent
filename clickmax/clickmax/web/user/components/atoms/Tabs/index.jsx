'use client'

import { cn } from '@/utils/classnames'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import Link from 'next/link'

export default function Tabs ({ tabs }) {
  return (
    <div className='w-full'>
      <div className='w-full flex flex-col ml-6 pb-6 border-b-[2px]'>
        <div className='shrink-0 flex gap-10 pl-0 items-center'>
          {tabs.map((tab, index) => (
            <Link
              key={index}
              href={tab.href}
              className={cn(
                tab.current
                  ? 'font-bold text-primary-max after:absolute after:inset-x-0 after:w-full after:h-[2px] after:bg-primary-max after:-bottom-[26px]'
                  : 'font-medium text-subtitle',
                'max-w-max min-w-max cursor-pointer flex-1 flex items-center flex-nowrap justify-center text-sm select-none outline-none relative'
              )}
              onClick={() => {
                triggerGTagEvent('click', {
                  event_label: tab.event_label,
                  event_category: tab.event_category,
                })
              }}
            >
              {tab.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
