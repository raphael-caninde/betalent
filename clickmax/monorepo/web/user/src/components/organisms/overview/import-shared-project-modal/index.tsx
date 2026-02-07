import { Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import { appToast } from '@/shared/ui/toast'

export interface ImportSharedProjectModalProps {
  sharedId?: string
}

export const ImportSharedProjectModal = NiceModal.create<ImportSharedProjectModalProps>(
  ({ sharedId }) => {
    const { visible, hide } = NiceModal.useModal()
    const [currentPhase, setCurrentPhase] = useState<'empty' | 'importing' | 'complete'>('empty')

    const { t: translations } = useTranslation()
    const t = translations('Project.Imported.ImportingProject', { returnObjects: true })
    const { t: footer } = useTranslation(undefined, {
      keyPrefix: 'Project.Imported.ImportingProject',
    })

    useEffect((): (() => void) => {
      if (visible) {
        // Reset to empty state when modal opens
        setCurrentPhase('empty')

        // Timer 1: Show empty state for 3 seconds
        const timer1 = setTimeout(() => {
          setCurrentPhase('importing')

          // Timer 2: Show importing state for 3 seconds, then close modal
          const timer2 = setTimeout(() => {
            setCurrentPhase('complete')
            // Close modal after a brief moment
            setTimeout(() => {
              appToast.success({
                title: `Projeto importado com sucesso ${sharedId}`,
                description: '',
              })
              handleClose()
            }, 500)
          }, 3000)

          return () => clearTimeout(timer2)
        }, 3000)

        return () => clearTimeout(timer1)
      }

      return () => {}
    }, [visible])

    const handleClose = () => {
      hide()
      // Reset state when modal closes
      setTimeout(() => {
        setCurrentPhase('empty')
      }, 300)
    }

    const renderEmptyState = () => {
      const widths = [
        'w-3/4',
        'w-full',
        'w-5/6',
        'w-2/3',
        'w-4/5',
        'w-full',
        'w-3/5',
        'w-5/6',
        'w-4/5',
        'w-2/3',
      ]

      return (
        <div className="flex max-h-[250px] min-h-[340px] w-full flex-col gap-3 overflow-y-auto rounded-2xl border border-gray-200 p-6">
          {[...Array(10)].map((_, index) => (
            <div key={index} className="flex w-full flex-row justify-between gap-4">
              <Skeleton.Base className={`h-[28px] ${widths[index]} rounded-2xl`} />
              <Skeleton.Base className="h-7 w-7 rounded-full" />
            </div>
          ))}
        </div>
      )
    }

    const renderImportingState = () => {
      const mockData = [
        {
          title: 'Funil de Lançamento - Lançamento Nômade Milionário (Mar 2024)',
          category: 'Funil',
          status: 'complete',
        },
        {
          title: 'Página de captura - Lançamento Nômade Milionário (Mar 2024)',
          category: 'Página',
          status: 'warning',
        },
        {
          title: 'Página de vendas - Desafio 10K em 30 Dias (Out 2024)',
          category: 'Página',
          status: 'failed',
        },
        {
          title: 'Funil de Desafio - Desafio 10K em 30 Dias (Out 2024)',
          category: 'Funil',
          status: 'in_progress',
        },
        {
          title: 'Fluxo de abandono - Lançamento Nômade Milionário',
          category: 'Fluxo de Mensagens',
          status: 'waiting',
        },
      ]

      const getStatusIcon = (status: string) => {
        switch (status) {
          case 'complete':
            return (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                <Icons.Check width={16} height={16} stroke="white" />
              </div>
            )
          case 'warning':
            return (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500">
                <span className="font-bold text-white text-xs">!</span>
              </div>
            )
          case 'failed':
            return (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500">
                <Icons.X width={22} height={22} stroke="white" />
              </div>
            )
          case 'in_progress':
            return (
              <div className="flex h-6 w-6 animate-spin items-center justify-center rounded-full bg-green-500">
                <div className="h-5 w-5 rounded-full bg-white" />
              </div>
            )
          case 'waiting':
            return (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-400">
                <div className="h-5 w-5 rounded-full bg-white" />
              </div>
            )
          default:
            return <div className="h-6 w-6 rounded-full bg-gray-300" />
        }
      }

      return (
        <div className="flex max-h-[400px] min-h-[340px] w-full flex-col gap-4 overflow-y-auto rounded-2xl border border-gray-200 p-4">
          {mockData.map((item, index) => (
            <div
              key={index}
              className="flex w-full flex-row items-center gap-3 overflow-hidden rounded-lg p-3 hover:bg-gray-50"
            >
              <div className="min-w-0 flex-1 overflow-hidden">
                <p className="truncate text-left font-medium text-gray-900 text-sm">{item.title}</p>
              </div>
              <div className="flex flex-shrink-0 items-center gap-3">
                <div className="flex justify-center rounded-full bg-gray-100 px-3 py-1">
                  <p className="whitespace-nowrap text-gray-500 text-xs">{item.category}</p>
                </div>
                {getStatusIcon(item.status)}
              </div>
            </div>
          ))}
        </div>
      )
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="max-h-[95vh] max-w-[640px] overflow-y-scroll px-10 pt-10 pb-[64px] [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-end">
                  <button onClick={handleClose} type="button">
                    <Icons.X width={38} height={38} className="text-[#989EA4]" />
                  </button>
                </div>
                <Modal.Title className="text-start font-bold text-4xl text-[#1C2024]">
                  {t.title}
                </Modal.Title>
                <Modal.Description className="text-start font-semibold text-[#80838D] text-base">
                  {t.subtitle}
                </Modal.Description>
              </div>

              <div className="flex flex-col items-center gap-5 text-center">
                <div className="w-full space-y-3">
                  <hr />
                  <div className="text-left">
                    <p className="font-bold text-black-base text-lg">{t.content}</p>
                  </div>
                </div>

                {currentPhase === 'empty' ? renderEmptyState() : renderImportingState()}

                <div className="items-center rounded-2xl p-6 sm:[background:_radial-gradient(100%_100%_at_0%_0%,_rgba(0,_174,_255,_0.04)_0%,_rgba(0,_174,_255,_0)_100%),_radial-gradient(100%_100%_at_100%_100%,_rgba(212,_255,_0,_0.12)_0%,_rgba(212,_255,_0,_0)_100%),_linear-gradient(0deg,_var(--neutrals-alpha-dark-alpha-dark-2,_rgba(0,_0,_0,_0.02)),_var(--neutrals-alpha-dark-alpha-dark-2,_rgba(0,_0,_0,_0.02)))]">
                  <p className="font-semibold text-[#60646C] text-sm">
                    <Trans
                      t={footer}
                      i18nKey="footer"
                      components={{
                        custom: (
                          <button
                            type="button"
                            className="cursor-pointer border-none bg-transparent p-0 text-[#03A0F0] underline underline-offset-4"
                            key="1"
                          >
                            link
                          </button>
                        ),
                      }}
                    />
                  </p>
                </div>
              </div>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)

export default ImportSharedProjectModal
