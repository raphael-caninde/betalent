'use client'

import { Icons } from '@/components/atoms'
import { AudioPlayer } from '@/components/molecules/AudioPlayer'
import { globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

const className = {
  'base-text': 'bg-white shadow-sm justify-between truncate text-ellipsis break-all flex gap-4 py-[6px] px-[14px] mb-4 text-gray-900 text-base -tracking-[0.3px] rounded-lg max-h-[34px]',
  'base-items': 'flex shadow-sm flex-col relative justify-between items-end w-full max-w-[296px] bg-white py-[6px] px-[14px] gap-0 mb-4 rounded-lg',
  'upload-content': 'flex max-h-[249px] max-w-[269px] justify-end',
  'upload-video': 'flex max-w-[269px] max-h-[304px] justify-end',
  'message-footer': 'flex flex-row flex-nowrap items-center justify-end text-[11px] pt-2 pb-1 text-gray-900 gap-[2px] min-w-[24px] font-normal tracking-[0.5px]',
  'base-archives': 'flex shadow-sm flex-col justify-between w-full max-w-[327px] bg-white py-[6px] px-[14px] mb-4 rounded-lg',
  'text-archives': 'flex max-w-[218px] truncate text-ellipsis break-all text-gray-900 text-[13px] leading-[120%] -tracking-[0.65px]',
  'icon-archives': 'p-[19px] rounded-lg w-14 h-14 gap-4 bg-gray-100',
}

function MessageFooter () {
  return (
    <div className={cn(className['message-footer'])}>
      <Icons.DoubleCheck fill="#0000ff" />
    </div>
  )
}

function PreviewItems ({ item }) {
  const editorTranslates = useTranslations('CreateWhatsApp.Body.Editor')

  function checkMultipleLines (message) {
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
          'flex-col pt-2 gap-0 max-h-none': checkMultipleLines(item?.content),
        })}
      >
        <div
          className={cn('flex justify-end max-w-[250px]', {
            'flex-col max-w-[327px] pr-1': checkMultipleLines(item?.content),
          })}
          dangerouslySetInnerHTML={{ __html: item?.content }}
        />
        <MessageFooter />
      </div>
    ),
    image: (
      <div className={cn(className['base-items'])}>
        <img
          width={269}
          height={249}
          src={item?.content ? item?.content : 'https://placehold.co/269x249'}
          alt={`image-${item?.id}`}
          className={cn(className['upload-content'])}
        />
        <MessageFooter />
      </div>
    ),
    audio: (
      <div className={cn(className['base-archives'], 'max-w-[250px] flex-row')}>
        {item?.content ? <AudioPlayer audioUrl={item.content} small /> : null}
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
            {item.fileName || editorTranslates('namelessFile')}
          </span>
        </div>
        <MessageFooter />
      </div>
    ),
    video: (
      <div className={cn(className['base-items'], 'pt-[14px] px-[14px]')}>
        <div className="flex w-full relative">
          <video
            width="269"
            height="304"
            src={item?.content ? item?.content : 'https://placehold.co/269x304'}
            alt={`video-${item?.id}`}
            className={cn(className['upload-video'])}
          >
            <source
              src={
                item?.content ? item?.content : 'https://placehold.co/269x304'
              }
              type="video/mp4"
            />
          </video>
          <Icons.PlayVideo
            width={40}
            height={40}
            stroke="#494B4F"
            className="absolute z-10 top-[calc(50%-20px)] left-[calc(50%-20px)]"
          />
        </div>
        <MessageFooter />
      </div>
    ),
  }

  return (
    <li className={cn('flex justify-end')}>
      {previewComponents[item.format]}
    </li>
  )
}

export default function PreviewBox () {
  const t = useTranslations('CreateWhatsApp.Body')

  const {
    whatsAppEditor: { messageBodyPartsItem },
  } = useSnapshot(globalStore)

  return (
    <div className="flex w-full flex-col gap-6 items-center">
      <p className="text-center text-xs font-semibold text-gray-500">
        {t('previewMessage')}
      </p>
      <ul className="w-full max-w-[391px] rounded-2xl bg-gray-100 min-h-[771px] max-h-[771px] overflow-auto pl-9 pr-7 pt-10 sticky top-14">
        {messageBodyPartsItem.map(item => (
            <PreviewItems key={item.id} item={item} />
        ))}
      </ul>
    </div>
  )
}
