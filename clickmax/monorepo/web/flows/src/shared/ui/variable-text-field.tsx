import type { RefObject } from 'react'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { EditTextInput } from './icons'

export type VariableTextFieldProps = {
  textRef: RefObject<HTMLTextAreaElement | null>
  text: string
  handleChangeText: (value: string) => void
  options: { name: string; value: string }[]
}

export function VariableTextField({
  textRef,
  text,
  handleChangeText,
  options,
}: VariableTextFieldProps) {
  function onSelect(value: string) {
    if (textRef?.current) {
      const cursorPosition = textRef?.current.selectionStart
      const newText = text.slice(0, cursorPosition) + value + text.slice(cursorPosition)
      handleChangeText(newText)
      setTimeout(() => {
        textRef.current!.setSelectionRange(
          cursorPosition + value.length,
          cursorPosition + value.length,
        )
        textRef.current!.focus()
      }, 0)
    }
  }

  const { t } = useLocalTranslation('shared.dynamicField')

  return (
    <div className="flex flex-col gap-4 p-5">
      <h4 className="font-manrope font-medium text-[14px] text-xs leading-[14.4px]">
        {t('title1')}
      </h4>
      <div className="flex flex-col">
        {options.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              onSelect(item.value)
            }}
            className="flex flex-row items-center gap-4 border-b border-b-gray-100 px-3 py-4 font-medium text-black-base text-xs leading-[14.4px] hover:bg-[#F8F9FA] hover:text-primary-500"
          >
            <EditTextInput />
            {item.name}
          </button>
        ))}
      </div>
    </div>
  )
}
