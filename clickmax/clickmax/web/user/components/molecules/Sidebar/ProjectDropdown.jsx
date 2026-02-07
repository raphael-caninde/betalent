'use client'

import { cn } from '@/utils/classnames'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Select, Icons } from '@clickmax/ui'
import { projectActions } from '@/store/ducks/project'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

const className = {
  'open-select': 'text-sm font-manrope font-semibold leading-[19px] text-black-base invisible -translate-x-20 transform transition-all duration-700 overflow-ellipsis whitespace-nowrap data-[animated="true"]:visible data-[animated="true"]:translate-x-0',
}

export default function ProjectDropdown ({ projects, sidebarOpen }) {
  const t = useTranslations('Sidebar')
  const { projectSlug } = useParams()

  const filteredProjects = [...projects]?.sort((a, b) => a.name.localeCompare(b.name))

  const destination = filteredProjects.length === 0 ? '/welcome' : '/projects'

  const [open, setOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState()
  const placeholder = t('select')

  useEffect(() => {
    if (!sidebarOpen) {
      setOpen(false)
    }
  }, [sidebarOpen])

  useEffect(() => {
    if (projectSlug) {
      projectActions.setProjectSelected(projects.find(data => projectSlug === data.slug)?.id)
      setSelectedItem(projects.find(data => projectSlug === data.slug))
    }
  }, [projectSlug])

  return (
    <Select.Root
      onIsOpenChange={(e) => {
        if (e.isOpen) {
          setOpen(e.isOpen)
        } else setOpen(false)
      }}
      items={filteredProjects}
      isOpen={open}

      onSelectedItemChange={({ selectedItem }) => {
        projectActions.setProjectSelected(selectedItem?.id)
        setSelectedItem(selectedItem)
      }}
      selectedItem={selectedItem}
    >
      <div className='relative mr-3'>
        <Select.Button
          className='relative items-center rounded-full border bg-white p-3 font-manrope'
          placeholder={placeholder}
          onClick={() => setOpen(!open)}
        >
          {({ selectedItem, open, placeholder }) => (
            <>
              <div className='flex items-center'>
                <div className='bg-primary-800 flex h-8 min-h-[32px] w-8 min-w-[32px] items-center justify-center rounded-full text-center'>
                {selectedItem?.imageIconUrl
                  ? (
                    <Image
                      src={selectedItem?.imageIconUrl}
                      alt={'Logo'}
                      width={32}
                      height={32}
                      className='w-8 h-8 rounded-full z-20'
                      unoptimized={true}
                    />
                    )
                  : (
                      <p className='text-sm font-bold text-white'>
                      {selectedItem
                        ? `${selectedItem.name.charAt(0).toUpperCase()}`
                        : `${placeholder?.charAt(0).toUpperCase()}`}
                    </p>
                    )}
                </div>
              </div>
              <div className='ml-2 flex w-full overflow-hidden'>
                <p
                  data-animated={sidebarOpen.toString()}
                  className={cn('overflow-ellipsis whitespace-nowrap', className['open-select'])}
                >
                  {selectedItem ? `${selectedItem.name}` : `${placeholder}`}
                </p>
              </div>
              <div className='relative right-2 top-0 ml-1 flex h-5 w-5 items-center justify-center bg-white'>
                <Icons.MiniArrow
                  className={cn('stroke-[#7A8696]', { 'rotate-180': open })}
                />
              </div>
            </>
          )}
        </Select.Button>

        {open && (
          <>
            <div className='cm-select-list border-400 absolute mt-[8px] max-h-[232px] rounded-2xl border bg-white p-0 transition-all'>
              <Select.List className='relative max-h-[172px] border-none bg-white p-0'>
                {({ highlightedIndex, getItemProps, items }) =>
                  items.map((item, index) => {
                    return (
                      <Link key={item.id} href={`/projects/${item.slug}/edit/dashboard`}>
                        <li
                          className='cm-select-item text-black-base flex max-h-[58px] items-center justify-center truncate px-4 py-6'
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
                      </Link>
                    )
                  })
                }
              </Select.List>
              <Link href={destination} className='cm-select-item text-primary-800 flex max-h-[58px] items-center justify-center truncate rounded-t-none border-t px-4 py-6 hover:bg-gray-100'>
                <p>{t('manageProject')}</p>
              </Link>
            </div>
          </>
        )}
      </div>
    </Select.Root>
  )
}
