import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import type { Trait } from 'grapesjs'
import { useState } from 'react'
import { OptionsCondensed } from '@/entities/editor/ui/property-field'
import type { Option } from '@/shared/model/contracts'
import { Input } from '../input'
import { TimePicker } from '../time-picker'

interface TimeCountdownProps {
  placeholder?: string
  defaultValue?: string
  key: string
  valueOrDefault?: string
  description?: string
  traitLabel?: string
  canClear?: boolean
  handleResetDefault?: () => void
  trait: Trait
}

export const TimeCountdown = ({
  key,
  traitLabel,
  canClear,
  handleResetDefault,
  trait,
}: TimeCountdownProps) => {
  const traitTarget = trait.target

  const [formatType, setFormatType] = useState<string>(
    traitTarget?.attributes?.attributes?.['data-format-type'] || 'seconds',
  )

  const secondsToTimeFormat = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const timeFormatToSeconds = (timeString: string): number => {
    if (!timeString) return 0

    const parts = timeString.split(':')
    if (parts.length !== 3) return 0

    const hours = parseInt(parts[0]!, 10) || 0
    const minutes = parseInt(parts[1]!, 10) || 0
    const seconds = parseInt(parts[2]!, 10) || 0

    return hours * 3600 + minutes * 60 + seconds
  }

  const getCurrentValue = (): string => {
    if (!trait.getValue()) return ''

    if (formatType === 'complete') {
      return trait.getValue()
    } else {
      const totalSeconds = timeFormatToSeconds(trait.getValue())
      return totalSeconds.toString()
    }
  }

  return (
    <>
      <div className="mb-5 flex w-full items-start gap-5 px-5">
        <p className="flex min-h-10 w-[134px] items-center font-semibold text-gray-900 text-xs">
          Formato
        </p>

        <div className="w-full flex-1">
          <OptionsCondensed
            options={
              [
                { value: 'seconds', label: 'Segundos' },
                { value: 'complete', label: 'hh:mm:ss' },
              ] as Array<Option>
            }
            onSelect={(value) => {
              setFormatType(value)
              traitTarget?.addAttributes({
                'data-format-type': value,
              })
            }}
            selected={formatType || 'seconds'}
          />
        </div>
      </div>

      <div className="mb-5 flex w-full items-start gap-5 px-5">
        <p className="flex min-h-10 w-[134px] items-center font-semibold text-gray-900 text-xs">
          {traitLabel}
          {canClear && (
            <button type="button" className="ml-2 hover:text-red-500" onClick={handleResetDefault}>
              <Icon path={mdiClose} size={0.7} />
            </button>
          )}
        </p>

        {formatType === 'complete' ? (
          <div className="w-full flex-1">
            <TimePicker
              onChange={(value) => {
                trait.setValue(String(value))
              }}
              key={key}
              value={getCurrentValue()}
            />
            <p className="mt-2 font-semibold text-gray-600 text-xs">
              Defina o momento do vídeo que deseja exibir na tela
            </p>
          </div>
        ) : (
          <div className="w-full flex-1">
            <Input
              onChange={(e) => {
                const seconds = parseInt(e.target.value, 10) || 0
                const timeFormatValue = secondsToTimeFormat(seconds)

                trait.setValue(timeFormatValue)
              }}
              key={key}
              value={getCurrentValue()}
              type="number"
              step={1}
              lang="pt-BR"
              placeholder="Segundos"
            />
            <p className="mt-2 font-semibold text-gray-600 text-xs">
              Defina o momento do vídeo que deseja exibir na tela em segundos
            </p>
          </div>
        )}
      </div>
    </>
  )
}
