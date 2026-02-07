import { Dropdown } from '@clickmax/ui'
import { type ReactNode, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { EmailEmojiPicker } from '@/components/molecules/editor-email/control-groups/email-emoji-picker'
import { cn } from '@/shared/lib/classnames'
import { type ContentProps, whatsAppEditorActions } from '@/store/ducks/whatsApp-editor'

interface DropdownPickerProps {
  icon: JSX.Element
  buttonClassName?: string
  contentClassName: string
  children: ReactNode
}

interface EditorTextProps {
  placeholder?: string
  onChange?: ({ referId, content }: ContentProps) => void
  referId: string
  initialContent?: string
}

function DropdownPicker({
  icon,
  buttonClassName,
  contentClassName,
  children,
}: DropdownPickerProps) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <button type="button" className={cn(buttonClassName)}>
          {icon}
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          sideOffset={10}
          align="center"
          side="right"
          className={cn('dropdown-shadow z-30', contentClassName)}
        >
          {children}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

export default function EditorTextWhatsapp({ referId }: EditorTextProps) {
  const { t: translation } = useTranslation()
  const t = translation('CreateWhatsApp.Body.Editor', { returnObjects: true })
  const [text, setText] = useState<string>('')
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

  const handleChangeText = (newText: string, isEmoji?: boolean) => {
    setText((prev) => {
      const newValue = isEmoji ? prev + newText : newText

      whatsAppEditorActions.setContentById({ referId: referId, content: { content: newValue } })
      return newValue
    })
  }

  return (
    <div className="relative flex min-h-[112px] w-full flex-col justify-between rounded-2xl bg-[#F9FAFB] pb-4 focus-within:border-gray-500">
      <textarea
        ref={textAreaRef}
        className="max-h-[112px] min-h-[112px] w-full resize-none rounded-2xl bg-[#F9FAFB] p-2 font-manrope font-medium text-black-base text-sm leading-[150%] placeholder:font-normal placeholder:text-[#989EA4] focus:border-transparent focus:outline-none focus:ring-0"
        placeholder={t.placeholder}
        value={text}
        onChange={(e) => handleChangeText(e.target.value)}
      />
      <div className="flex w-full justify-between px-4 pt-2">
        <div className="flex gap-4">
          <DropdownPicker
            icon={<Icons.FaceEmoticon width={18} height={18} />}
            contentClassName="w-full max-h-[345px] max-w-[300px]"
          >
            <EmailEmojiPicker
              onSelectEmoji={(value) => handleChangeText(value, true)}
              theme="light"
            />
          </DropdownPicker>

          <DropdownPicker
            icon={<Icons.Brackets width={18} height={18} />}
            contentClassName="flex flex-col gap-2 p-2 min-w-[106px] w-full item-start justify-start max-h-[120px] rounded-lg"
          >
            <button
              type="button"
              className="flex max-w-max flex-nowrap rounded-[14px] bg-[#B3FF53] px-[10px] py-1 text-[#047857] text-[9px] leading-[222%]"
              onClick={() => handleChangeText('{name}')}
            >
              {t.name}
            </button>
            <button
              type="button"
              className="flex max-w-max flex-nowrap rounded-[14px] bg-[#B3FF53] px-[10px] py-1 text-[#047857] text-[9px] leading-[222%]"
              onClick={() => handleChangeText('{email}')}
            >
              {t.email}
            </button>
          </DropdownPicker>
        </div>
        <span className="font-normal text-gray-500 text-xs">{2000 - text.length}</span>
      </div>
    </div>
  )
}
