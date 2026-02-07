import { Delete } from '@/shared/ui/icons'

const colors = [
  '#FF6717',
  '#FFB829',
  '#75DCB7',
  '#00D088',
  '#8AD2FA',
  '#0095E0',
  '#ABB8C3',
  '#F0084C',
  '#FA8CA7',
  '#9C11EB',
]

interface EditorRteColorPickerProps {
  color: string | undefined
  onChange: (color: string) => void
  clearFull: boolean
}

export function EditorRteColorPicker({ color, onChange, clearFull }: EditorRteColorPickerProps) {
  return (
    <div className="flex w-[278px] flex-wrap gap-2 rounded-2xl border border-gray-2020 bg-white p-4">
      {colors.map((currentColor) => (
        <button
          style={{ background: currentColor }}
          key={currentColor}
          className="h-[28px] w-[28px] cursor-pointer rounded"
          onClick={() => onChange(currentColor)}
        />
      ))}
      <div className="relative flex max-w-[136px]">
        <span className="flex items-center justify-center rounded-l-lg border border-gray-200 bg-gray-100 px-3 py-1 font-semibold text-gray-600 text-xs">
          #
        </span>
        <input
          value={color === 'transparent' ? '' : color?.replace('#', '')}
          className="w-full rounded-r-lg border border-gray-200 border-l-0 py-1 pr-6 pl-2 font-semibold text-gray-600 text-xs outline-none"
          onChange={(e) => onChange(e.target.value)}
        />

        {color && (
          <Delete
            width={16}
            height={16}
            className="-translate-y-1/2 absolute top-1/2 right-1 cursor-pointer"
            onClick={() => onChange(clearFull ? '' : 'transparent')}
          />
        )}
      </div>
    </div>
  )
}
