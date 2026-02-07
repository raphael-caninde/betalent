'use client'

import { cn } from '@/utils/classnames'

export default function SideTabItem ({ selected, onClick, name, value, count }) {
  return (
    <li
      key={value}
      role="checkbox"
      className={cn(
        'text-sm flex justify-between font-medium text-[#363940] py-3 pl-[12px] pr-[7px] cursor-pointer rounded-[4px] transition-colors hover:text-primary-max',
        { 'text-primary-ultra font-bold': selected }
      )}
      aria-checked={selected}
      onClick={onClick}
    >
      <p className="font-semibold leading-[19px]">{name}</p>
      {count && (
        <p
          className={cn(
            'py-[3px] px-[5.5px] text-[9px] text-[#717984}] font-bold leading-normal rounded-[50px] bg-details-hover2',

            { 'text-primary-ultra': selected }
          )}
        >
          {Number(count) > 9 ? count : `0${count}`}
        </p>
      )}
    </li>
  )
}
