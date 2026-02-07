import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import { AudioPlayer } from '@/components/molecules/audio-player'
import type { EditorType } from '@/components/molecules/editor-selector'
import { cn } from '@/shared/lib/classnames'
import { type MessageItem, WhatsAppEditorStore } from '@/store/ducks/whatsApp-editor'

const className = {
  'base-text':
    'flex bg-white shadow-sm justify-end truncate text-ellipsis break-all gap-4 py-[6px] px-[14px] text-gray-900 text-base -tracking-[0.3px] rounded-lg',
  'base-items':
    'flex shadow-sm flex-col relative justify-end items-end w-full max-w-[296px] bg-white py-[6px] px-[14px] gap-0 rounded-lg',
  'upload-content': 'flex max-h-[249px] max-w-[269px] justify-end',
  'upload-video': 'flex max-w-[269px] max-h-[304px] justify-end',
  'message-footer':
    'flex flex-row flex-nowrap items-center justify-end text-[11px] pt-2 pb-1 text-gray-900 gap-[2px] min-w-[24px] font-normal tracking-[0.5px]',
  'base-archives':
    'flex shadow-sm flex-col justify-between w-full max-w-[327px] bg-white py-[6px] px-[14px] rounded-lg',
  'text-archives':
    'flex max-w-[218px] truncate text-ellipsis break-all text-gray-900 text-[13px] leading-[120%] -tracking-[0.65px]',
  'icon-archives': 'p-[19px] rounded-lg w-14 h-14 gap-4 bg-gray-100',
}

function MessageFooter() {
  return (
    <div className={cn(className['message-footer'])}>
      <Icons.DoubleCheck fill="#0000FF" />
    </div>
  )
}

interface PreviewItemsProps {
  item: MessageItem
}

function PreviewItems({ item }: PreviewItemsProps) {
  const { t: translations } = useTranslation()
  const editorTranslates = translations('CreateWhatsApp.Body.Editor', { returnObjects: true })

  function checkMultipleLines(message: string | null) {
    if (!message) {
      return
    }

    const paragraphCount = (message.match(/<p>/g) || []).length
    if (
      message?.replace(/<[^>]*>/g, '').length >= 27 ||
      message?.includes('<br>') ||
      paragraphCount > 1
    ) {
      return true
    }
    return false
  }

  const previewComponents = {
    text: (
      <div
        className={cn(className['base-text'], {
          'flex-col gap-0 pt-2': checkMultipleLines(item?.content),
        })}
      >
        <div
          className={cn('flex w-full justify-end', {
            'max-w-[327px] flex-col': checkMultipleLines(item?.content),
            'max-w-[250px]': !checkMultipleLines(item?.content),
          })}
        >
          {item?.content!}
        </div>
        <MessageFooter />
      </div>
    ),
    image: (
      <div className={cn(className['base-items'])}>
        <img
          width={269}
          height={249}
          src={item?.content ? item?.content : 'https://placehold.co/269x249'}
          alt={`image-${item?.content}`}
          className={cn(className['upload-content'])}
        />
        <MessageFooter />
      </div>
    ),
    audio: (
      <div className={cn(className['base-archives'])}>
        {item?.content ? <AudioPlayer audioUrl={item.content} small /> : <div />}
        <MessageFooter />
      </div>
    ),
    file: (
      <div className={cn(className['base-archives'])}>
        <div className="flex w-full items-center justify-start gap-4">
          <div className={cn(className['icon-archives'])}>
            <Icons.PaperClip width={18} height={18} stroke="#494B4F" />
          </div>
          <span className={cn(className['text-archives'])}>
            {item.fileName || editorTranslates.namelessFile}
          </span>
        </div>
        <MessageFooter />
      </div>
    ),
    video: (
      <div className={cn(className['base-items'], 'px-[14px] pt-[14px]')}>
        <div className="relative flex w-full">
          <video
            width="269"
            height="304"
            src={item?.content ? item?.content : 'https://placehold.co/269x304'}
            className={cn(className['upload-video'])}
          >
            <source
              src={item?.content ? item?.content : 'https://placehold.co/269x304'}
              type="video/mp4"
            />
          </video>
          <Icons.PlayVideo
            width={40}
            height={40}
            stroke="#494B4F"
            className="absolute top-[calc(50%-20px)] left-[calc(50%-20px)] z-10"
          />
        </div>
        <MessageFooter />
      </div>
    ),
  } as Record<EditorType, ReactNode>

  return (
    <li className={cn('flex justify-end', item.format !== 'text' && 'justify-end')}>
      {previewComponents[item.format as EditorType]}
    </li>
  )
}

export default function PreviewBox() {
  const { messageBodyPartsItem } = useSnapshot(WhatsAppEditorStore)

  return (
    <div className="flex w-full justify-center rounded-2xl bg-[#F9FAFB] py-10">
      <ul className="sticky top-14 flex max-h-[771px] min-h-[771px] w-full max-w-[391px] flex-col gap-4 overflow-auto rounded-2xl border border-gray-300 bg-[#F9FAFB] px-7 py-10">
        {messageBodyPartsItem.map((item: MessageItem) => (
          <PreviewItems key={item.id} item={item} />
        ))}
      </ul>
    </div>
  )
}
