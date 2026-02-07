import { Button, Icons, Input, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import EditorEmail from '@/components/molecules/editor-email'
import { useSheet } from '@/hook/use-sheet'
import { hermesRepository } from '@/repository/hermes-repository'
import { appToast } from '@/shared/ui/toast'

export const PreviewEmailModal = NiceModal.create(
  ({
    messageId,
    senderSignatureId,
    html,
  }: {
    messageId: string
    senderSignatureId: string
    html: string
  }) => {
    const { visible, close } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('CreateEmail.PreviewEmailModal', { returnObjects: true })

    const { usePreviewEmailMessage } = hermesRepository
    const { mutateAsync, isPending } = usePreviewEmailMessage()

    const [emails, setEmails] = useState<string[]>([])
    const [inputEmail, setInputEmail] = useState<string>('')

    const addEmail = () => {
      const trimmed = inputEmail.trim()
      if (trimmed && !emails.includes(trimmed) && emails.length < 5) {
        setEmails((prev) => [...prev, trimmed])
        setInputEmail('')
      }
    }

    const removeEmail = (index: number) => {
      setEmails((prev) => prev.filter((_, i) => i !== index))
    }

    const onSubmit = async () => {
      const to = emails.map((e) => e.trim()).filter(Boolean)
      if (to.length === 0) {
        appToast.error({ title: 'Erro', description: 'Informe ao menos um e-mail' })
        return
      }
      try {
        await mutateAsync({ data: { messageId, senderSignatureId, to } })
        appToast.success({ title: 'Sucesso', description: 'E-mail de teste enviado' })
        close()
      } catch (error: any) {
        appToast.error({ title: 'Erro', description: error.message })
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="max-h-[90vh] min-w-[60vw] max-w-full overflow-y-scroll [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-full flex-col gap-4 p-6">
              <div className="flex w-full flex-col gap-4">
                <button type="button" onClick={close} className="self-end">
                  <Icons.Close />
                </button>
                <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
                  {t.title}
                </Modal.Title>
                <hr />
              </div>

              <div className="flex w-full flex-col gap-4">
                <div className="flex w-full items-center gap-4">
                  <Input.Field
                    type="email"
                    placeholder="email"
                    value={inputEmail}
                    onChange={(e) => setInputEmail(e.target.value)}
                  />
                  {emails.length < 6 && (
                    <Button type="button" variant="ghost" onClick={addEmail} disabled={!inputEmail}>
                      {t.add}
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {emails.map((email, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 rounded-xl bg-gray-100 px-2 py-1 text-[10px] text-black-base uppercase"
                    >
                      <span className="max-w-[141px] truncate font-bold text-black-base">
                        {email}
                      </span>
                      <button
                        type="button"
                        className="text-red-600 hover:underline"
                        onClick={() => removeEmail(index)}
                      >
                        x
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <EditorEmail
                isShowActions={false}
                updateContentState={() => {}}
                initialContent={html}
              />

              <div className="flex w-full justify-end gap-4">
                <Modal.Cancel>
                  <Button
                    onClick={close}
                    className="w-full min-w-[160px]"
                    size="large"
                    variant="outlined"
                  >
                    {t.cancel}
                  </Button>
                </Modal.Cancel>
                <Modal.Action>
                  <Button
                    size="large"
                    className="w-full min-w-[160px]"
                    onClick={onSubmit}
                    isLoading={isPending}
                  >
                    {t.done}
                  </Button>
                </Modal.Action>
              </div>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
