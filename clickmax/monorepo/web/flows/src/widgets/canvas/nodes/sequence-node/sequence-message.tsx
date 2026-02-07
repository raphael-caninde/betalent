import { Handle, Position } from 'reactflow'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { isSendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { AudioPlayer } from '@/features/workflow/setup-message/ui/message/message-audio/audio-player'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { LinkIcon, PaperClip } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'

interface MessageProps {
  step: SequenceSendMessageStep
}

function TextContent({ step }: MessageProps) {
  const { input } = step
  return (
    <div className="sequence__text flex flex-col gap-1 rounded-lg bg-gray-base px-3.5 py-3">
      <p className="whitespace-normal break-words font-[600] text-gray-900 text-xs">
        {input?.message?.content}
      </p>
      <MessageButtons step={step} />
    </div>
  )
}

function ImageContent({ step }: MessageProps) {
  const { input } = step
  const { t } = useLocalTranslation('nodes.sequence.message.image')
  const content = input?.message?.content

  return (
    <div className="sequence__text flex flex-col gap-2 rounded-lg bg-gray-base px-3 py-3">
      {content ? (
        <div className="rounded-lg bg-gray-base">
          <img
            alt="content"
            src={content}
            className="max-h-[175px] max-w-[178px] rounded-lg object-cover"
          />
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <p className="w-full text-center font-medium text-[10px] text-primary-800">
            {t('emptyState')}
          </p>
        </div>
      )}
    </div>
  )
}

function AudioContent({ step }: MessageProps) {
  const { input } = step
  const { t } = useLocalTranslation('nodes.sequence.message.audio')
  const metadata = getStepMetadata(step)

  const fileName = metadata?.fileName
  const audio = input?.message?.content

  return (
    <div className="sequence__text flex flex-col gap-2 rounded-lg bg-gray-base px-3 py-3">
      {audio ? (
        <div className="flex flex-col gap-2">
          <AudioPlayer audioUrl={audio} small />

          {!metadata?.isRecorded ? (
            <p className="w-full overflow-hidden text-ellipsis whitespace-nowrap font-medium text-[10px] text-gray-600">
              {fileName}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <p className="w-full text-center font-medium text-[10px] text-primary-800">
            {t('emptyState')}
          </p>
        </div>
      )}
    </div>
  )
}

function VideoContent({ step }: MessageProps) {
  const { input } = step
  const { t } = useLocalTranslation('nodes.sequence.message.video')
  const content = input?.message?.content

  return (
    <div className="sequence__text flex flex-col gap-2 rounded-lg bg-gray-base px-3 py-3">
      {content ? (
        <div className="rounded-lg bg-gray-base">
          <video controls src={content} className="max-h-[101px] w-full rounded-lg object-cover" />
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <p className="w-full text-center font-medium text-[10px] text-primary-800">
            {t('emptyState')}
          </p>
        </div>
      )}
    </div>
  )
}

function FileContent({ step }: MessageProps) {
  const { input } = step
  const { t } = useLocalTranslation('nodes.sequence.message.file')
  const file = input?.message?.content
  const fileName = getStepMetadata(step)?.fileName

  return (
    <div className="sequence__text flex flex-col gap-2 rounded-lg bg-gray-base px-3 py-3">
      {file ? (
        <div className="flex flex-col items-center rounded-lg bg-gray-base">
          <PaperClip />

          <p className="w-full font-medium text-[#363940] text-[10px]">{fileName}</p>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <p className="w-full text-center font-medium text-[10px] text-primary-800">
            {t('emptyState')}
          </p>
        </div>
      )}
    </div>
  )
}

function MessageButtons({ step }: MessageProps) {
  if (!isSendButtonMessageStep(step)) return null

  return (
    <div className="space-y-1.5 pt-2">
      {step.input.message.buttons.map((button) => (
        <Tooltip
          key={button.id}
          side="right"
          arrow
          arrowClassName="fill-gray-200"
          className="border-none bg-gray-200 py-2 font-semibold text-blue-500 text-lg underline shadow"
          message={
            <a href={button.browserUrl} target="_blank" rel="noreferrer noopener">
              {button.browserUrl}
            </a>
          }
          disabled={!button.browserUrl}
        >
          <button
            type="button"
            className="group/btn relative flex min-w-full items-center justify-start rounded-lg bg-workflow-muted p-2 text-blue-500 ring-1 ring-gray-300 hover:ring-primary-400"
          >
            {button.label}

            {button.browserUrl ? (
              <LinkIcon className="!absolute !right-6 !size-[11px] text-blue-500" strokeWidth={2} />
            ) : null}

            <Handle
              id={`${step.id}_${button.id}`}
              type="source"
              position={Position.Right}
              className="!absolute !right-[5px] !size-2.5 !-translate-y-1/2 !bg-gray-200 group-hover/btn:!bg-primary-400"
            />
          </button>
        </Tooltip>
      ))}
    </div>
  )
}

const contents: Record<
  SequenceSendMessageStep['input']['message']['type'],
  (props: MessageProps) => React.JSX.Element
> = {
  text: TextContent,
  button: TextContent,
  audio: AudioContent,
  video: VideoContent,
  image: ImageContent,
  file: FileContent,
}

export function SequenceMessage({ step }: MessageProps) {
  const Component = contents[step.input.message.type]
  return <Component step={step} />
}
