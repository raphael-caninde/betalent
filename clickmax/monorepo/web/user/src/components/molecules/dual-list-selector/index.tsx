import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface DualListSelectorProps {
  className?: string
  onSelect: (item: any) => void
  onRemove: (item: any) => void
  avaliableTags: { id: string; name: string }[]
  selectedTags: { id: string; name: string }[]
}

export default function DualListSelector({
  className,
  onSelect,
  onRemove,
  avaliableTags,
  selectedTags,
}: DualListSelectorProps) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.OrganizeColumns.kanbanSettings', {
    returnObjects: true,
  })

  const [scrollAvaliable, setScrollAvaliable] = useState(false)
  const [scrollSelected, setScrollSelected] = useState(false)
  const avaliableRef = useRef(null)
  const selectedRef = useRef(null)

  const checkScroll = (
    ref: React.RefObject<HTMLDivElement>,
    setScrollState: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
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
      <div className="relative flex h-full w-full flex-col gap-4">
        <span className="font-medium text-base-black text-sm">{t.available}</span>
        <div
          className={cn(
            'relative h-[343px] min-w-[188px] rounded-2xl border border-[#D7DDE6] px-2 pt-2',
            className,
          )}
        >
          {scrollAvaliable && <Icons.PointerUp className="absolute top-0 right-[-16.5px] z-10" />}
          <div
            ref={avaliableRef}
            className={cn(
              'absolute top-0 right-[-18px] bottom-0 left-0 list-scroll overflow-y-auto py-4 pr-5 pl-4',
              { 'pr-8': !scrollAvaliable },
            )}
          >
            <div className="flex flex-col gap-4">
              {avaliableTags?.length > 0 &&
                avaliableTags.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <p className="max-w-[200px] truncate font-semibold text-base-black text-sm leading-[16.8px]">
                      {item.name}
                    </p>
                    <button type="button" onClick={() => onSelect(item)}>
                      <Icons.PlusList />
                    </button>
                  </div>
                ))}
            </div>
          </div>
          {scrollAvaliable && (
            <Icons.PointerDown className="absolute right-[-16.5px] bottom-0 z-10" />
          )}
          {(avaliableTags?.length === 0 || !avaliableTags) &&
            (selectedTags?.length === 0 || !selectedTags) && (
              <div className="flex h-full items-center justify-center">
                <span className="max-w-[227px] text-center font-semibold text-base-black text-sm">
                  {t.empty}
                </span>
              </div>
            )}
        </div>
      </div>
      <div className="relative flex h-full w-full flex-col gap-4">
        <span className="font-medium text-base-black text-sm">{t.selected}</span>
        <div
          className={cn(
            'relative h-[343px] min-w-[188px] rounded-2xl border border-[#D7DDE6] px-2 pt-2',
            className,
          )}
        >
          {scrollSelected && <Icons.PointerUp className="absolute top-0 right-[-16.5px] z-10" />}
          <div
            ref={selectedRef}
            className={cn(
              'absolute top-0 right-[-18px] bottom-0 left-0 list-scroll overflow-y-auto py-4 pr-5 pl-4',
              { 'pr-8': !scrollSelected },
            )}
          >
            <div className="flex flex-col gap-4">
              {selectedTags?.length > 0 &&
                selectedTags.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <p className="max-w-[200px] truncate font-semibold text-base-black text-sm leading-[16.8px]">
                      {item.name}
                    </p>
                    <button type="button" onClick={() => onRemove(item)}>
                      <Icons.Remove />
                    </button>
                  </div>
                ))}
            </div>
          </div>
          {scrollSelected && (
            <Icons.PointerDown className="absolute right-[-16.5px] bottom-0 z-10" />
          )}
        </div>
      </div>
    </div>
  )
}
