import { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/classnames'

interface ElementBlocksProps {
  label: string
  onSelect: () => void
  media: string
  disabled?: boolean
}

export function ElementBlock({ label, media, onSelect, disabled }: ElementBlocksProps) {
  const imageRef = useRef<HTMLImageElement>(null)
  const mediaIsSvg = media.includes('</svg>')
  const [className, setClassName] = useState('object-none')

  useEffect(() => {
    if (!imageRef.current) return

    const width = imageRef.current.naturalWidth

    if (width > 119) {
      setClassName('object-cover')
    }
  }, [])

  return (
    <li className="element-block group flex h-[110px] rounded-xl border border-gray-200 bg-white transition-colors duration-300 hover:border-primary-600">
      <button
        onClick={() => onSelect()}
        className="flex h-full w-full flex-col items-center justify-center px-1.5 pt-5 pb-2 disabled:cursor-not-allowed"
        disabled={disabled}
      >
        {mediaIsSvg ? (
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Media is SVG and needs to be rendered as HTML
          <div dangerouslySetInnerHTML={{ __html: media }} />
        ) : (
          <img
            src={media}
            alt={label}
            className={cn('h-[50px] object-cover', className)}
            ref={imageRef}
          />
        )}

        <p className="mt-auto whitespace-pre-wrap font-bold text-[10px] text-gray-700 uppercase leading-[13px] transition-colors duration-300 group-hover:text-primary-600">
          {label}
        </p>
      </button>
    </li>
  )
}
