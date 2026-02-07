/** biome-ignore-all lint/correctness/noNestedComponentDefinitions: preview column */
import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import * as PropertyField from '@/entities/editor/ui/property-field'

export interface EditorColumnFieldProps {
  label: string
  canClear: boolean
  value: string
  handleReset: () => void
  onChange: (value: string) => void
  max: number
  min: number
}

export function EditorColumnField({
  label,
  handleReset,
  canClear,
  value,
  onChange,
  max,
  min,
}: EditorColumnFieldProps) {
  const PreviewColumn = (number: number) => {
    const columns = Array.from({ length: number }, (_, index) => (
      <>
        <div
          className="flex h-[41px] w-full items-center justify-center rounded-lg bg-[#D7DDE6]"
          key={index + 1}
        >
          {max / Number(value)}
        </div>

        {index < number - 1 ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1"
            height="15"
            viewBox="0 0 1 15"
            fill="none"
          >
            <path d="M0.5 1L0.499999 14" stroke="#7A8696" strokeLinecap="round" />
          </svg>
        ) : null}
      </>
    ))

    return columns
  }

  return (
    <>
      <div className="mb-5 flex w-full items-center gap-5 px-5">
        <p className="flex w-[134px] font-semibold text-gray-900 text-xs">
          {label}
          {canClear && (
            <button type="button" className="ml-2 hover:text-red-500" onClick={handleReset}>
              <Icon path={mdiClose} size={0.7} />
            </button>
          )}
        </p>

        <div className="w-full flex-1">
          <PropertyField.NumberSelector
            onChange={(newValue) => {
              onChange(newValue)
            }}
            value={Number.parseInt(`${value || 0}`, 10)}
            max={max}
            min={min}
          />
        </div>
      </div>

      <div className="px-5">
        <div className="mb-5 flex w-full items-center rounded-lg border border-[#F0F2F8]">
          <div className="m-2 flex w-full items-center justify-center gap-2">
            {PreviewColumn(Number(value))}
          </div>
        </div>
      </div>
    </>
  )
}
