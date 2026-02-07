'use client'

import { Icons } from '@/components/atoms'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Code from '@tiptap/extension-code'
import dynamic from 'next/dynamic'
import { cn } from '@/utils/classnames'
import sanitizeHtml from 'sanitize-html'
import { Dropdown } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import DelayDrowpdown from '../DelayDropdown'

const EmoticonPicker = dynamic(
  () => {
    return import('emoji-picker-react')
  },
  { ssr: false }
)

function DropdownPicker ({ icon, buttonClassName, contentClassName, children }) {
  return (
    <Dropdown.Root>

      <Dropdown.Trigger>
        <button type='button' className={cn(buttonClassName)}>
          {icon}
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content sideOffset={10} align='center' side='right' className={cn('dropdown-shadow z-30', contentClassName)}>
          {children}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

export default function EditorTextWhatsapp ({ placeholder, onChange, refferId, initialContent }) {
  const t = useTranslations('CreateWhatsApp.Body.Editor')

  function onEmojiClick (emojiObject) {
    editor.chain().focus().insertContent(`${emojiObject.emoji}`).run()
  }

  function onBracketAttributesClick (attributes) {
    editor.chain().focus().insertContent(attributes).run()
  }

  const sanitizeEditorHtml = (message) => {
    return sanitizeHtml(message, {
      allowedTags: ['p', 'strong', 'br', 'em', 's', 'code'],
    })
  }

  const editor = useEditor({
    extensions: [
      StarterKit,
      Code,
    ],
    editorProps: {
      attributes: {
        class: 'flex flex-col focus:outline-none min-h-[102px] max-h-[102px] overflow-auto w-full pb-5 px-4 pt-6 cursor-text',
      },
    },
    onUpdate ({ editor }) {
      onChange(refferId, { content: sanitizeEditorHtml(editor.getHTML()) })
    },
    onCreate ({ editor }) {
      if (editor) {
        editor.commands.insertContent(initialContent)
      }
    }
  })

  if (!editor) {
    return null
  }

  return (
    <div className='relative w-full flex flex-col justify-between pb-4 min-h-[112px] border rounded-2xl border-gray-300 bg-[#F9FAFB] focus-within:border-gray-500'>
      {/* {editor && <BubbleMenu className='flex p-2 gap-2 rounded-xl bg-gray-600' editor={editor} tippyOptions={{ duration: 100 }}>
        <button
          type='button'
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={cn('p-2', editor.isActive('bold') ? 'is-active' : '')}
        >
          <Icons.Bold width={20} fill={editor.isActive('bold') ? '#1D0092' : '#F9FAFB'} />
        </button>
        <button
          type='button'
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={cn('p-2', editor.isActive('italic') ? 'is-active' : '')}
        >
          <Icons.Italic width={20} fill={editor.isActive('italic') ? '#1D0092' : '#F9FAFB'}/>
        </button>
        <button
          type='button'
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={cn('p-2', editor.isActive('strike') ? 'is-active' : '')}
        >
          <Icons.StrikeThrough width={20} fill={editor.isActive('strike') ? '#1D0092' : '#F9FAFB'} />
        </button>
        <button
          type='button'
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={cn('p-2', editor.isActive('code') ? 'is-active' : '')}
        >
          <Icons.Code width={20} stroke={editor.isActive('code') ? '#1D0092' : '#F9FAFB'} />
        </button>
      </BubbleMenu>} */}
      <EditorContent placeholder={placeholder} editor={editor} />
      <div className='flex pt-2 px-4 gap-4 w-full relative'>
        <DropdownPicker icon={<Icons.FaceEmoticon width={18} height={18} />} contentClassName='w-full max-h-[345px] max-w-[300px]'>
          <EmoticonPicker previewConfig={{ showPreview: false }} height={345} width={300} searchDisabled onEmojiClick={emojiObject => onEmojiClick(emojiObject)} />
        </DropdownPicker>

        <DropdownPicker icon={<Icons.Brackets width={18} height={18} />} contentClassName='flex flex-col gap-2 p-2 min-w-[106px] w-full item-start justify-start max-h-[120px] rounded-lg'>
          <button type='button' className='max-w-max py-1 px-[10px] text-[9px] leading-[222%] text-[#047857] bg-[#B3FF53] rounded-[14px] flex flex-nowrap' onClick={() => onBracketAttributesClick('{name}')}>{t('name')}</button>
          <button type='button' className='max-w-max py-1 px-[10px] text-[9px] leading-[222%] text-[#047857] bg-[#B3FF53] rounded-[14px] flex flex-nowrap' onClick={() => onBracketAttributesClick('{email}')}>{t('email')}</button>
        </DropdownPicker>

        <DelayDrowpdown refferId={refferId} />

      </div>
      {/* <div className='w-full flex items-center max-h-[47px] px-5 border-dashed rounded-b-2xl border-gray-300 bg-white'>
        <button
          type="button"
          onClick={() => modalActions.open({ id: Drawers.ADD_TELEGRAM_BUTTON })}
          className="flex w-full text-sm text-black-base leading-[120%] -tracking-[0.07px]">
          Adicione um botão
        </button>
      </div> */}
    </div>
  )
}
