import type { SendEmailMessageStep } from '@clickmax/flows-sdk'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Node } from '@/entities/workflow/ui/node'
import {
  openEmailEditorDrawer,
  openSetupEmailDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { useStepEmailList } from '@/features/workflow/step-base/model/step-data/use-step-email-list'
import { normalizeHtmlString, parseHTML, stripPreHeader } from '@/shared/lib/dom-helpers'
import { findButtonsInDOM } from '@/shared/lib/email-builder-helpers'
import './preview-styles.css'

interface EmailContentProps {
  text?: string
}

interface EmailMessageProps {
  step: OptionalStep<SendEmailMessageStep>
  interactive: boolean
}

function splitHtmlMessages(html: string) {
  return html.split(/(?:<br\/?>)+/).filter((section) => !!section.trim())
}

function getAllButtonsFromHtml(html: string) {
  return findButtonsInDOM(parseHTML(stripPreHeader(html)))
}

const EmailContent = memo(({ text = '' }: EmailContentProps) => {
  const normalizedHtml = normalizeHtmlString(text)

  const buttons = getAllButtonsFromHtml(text)

  const messages = splitHtmlMessages(normalizedHtml)

  return (
    <div className="sequence__text sequence__text__email w-full space-y-1.5 break-words">
      {messages.map((message, i) => (
        <div
          key={i}
          className="rounded-lg bg-gray-100 p-2"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: proposital
          dangerouslySetInnerHTML={{ __html: message }}
        />
      ))}
      {buttons.map((button, index) => (
        <div key={index} className="rounded-lg bg-gray-100 p-2">
          <button
            type="button"
            className="flex min-w-full items-center justify-start rounded-lg bg-workflow-muted p-2 text-blue-500 ring-1 ring-gray-300"
          >
            {button.innerText}
          </button>
        </div>
      ))}
    </div>
  )
})

EmailContent.displayName = 'EmailContent'

export function EmailMessage({ step, interactive }: EmailMessageProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.email.contents' })

  const { data } = useStepEmailList()

  const message = step.input?.message

  const sender = data?.find((s) => s.id === step.input?.emailSenderSignatureId)
  const content = message?.content
  const subject = message?.subject

  if (!sender && !content && !subject) return null

  return (
    <div
      className="textleft flex flex-col gap-2"
      onClick={() => {
        if (interactive) void openSetupEmailDrawer({ stepId: step.id })
      }}
      onKeyDown={() => {
        if (interactive) void openSetupEmailDrawer({ stepId: step.id })
      }}
    >
      <div className="border-b px-2.5 py-2">
        <h1 className="max-w-[180px] font-semibold text-[10px] text-gray-500">{t('sender')}</h1>
        <p className="max-w-[180px] truncate font-bold text-[10px] text-black-base">
          {sender ? t('senderDisplay', { sender: sender.name }) : null}
        </p>
      </div>
      <div className="border-b px-2.5 py-2">
        <h1 className="max-w-[180px] font-semibold text-[10px] text-gray-500">{t('subject')}</h1>
        <p className="max-w-[180px] truncate font-bold text-[10px] text-black-base">
          {message?.subject}
        </p>
      </div>

      <div className="py-3">
        {message?.content ? (
          <EmailContent text={message.content} />
        ) : (
          <Node.Action
            onClick={(e) => {
              e.stopPropagation()
              if (interactive) void openEmailEditorDrawer({ stepId: step.id })
            }}
          >
            <p className="text-[10px] text-blue-700">{t('emptyState')}</p>
          </Node.Action>
        )}
      </div>
    </div>
  )
}
