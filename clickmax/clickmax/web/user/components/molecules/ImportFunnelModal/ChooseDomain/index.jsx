import { RadioGroup } from '@headlessui/react'

import { Modal } from '@/components/molecules'
import { Modals, Sizes } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { cn } from '@/utils/classnames'
import { Badge } from '@/components/atoms'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useErrors } from '@/hooks'
import { Button } from '@clickmax/ui'
import ExceededModal from '@/components/organisms/App/ExceededModal'

export default function ChooseDomain ({ handleClose }) {
  const router = useRouter()

  const errorMessages = useTranslations('Error')
  const t = useTranslations('ImportFunnel.ChooseDomain')

  const { getMessage } = useErrors(errorMessages)

  const {
    domain: { listAll: { data: allDomains } },
    shareFunnel: { token, import: { projectName, project: selectedProject, domain: selectedDomain } }
  } = useSnapshot(globalStore)

  async function handleClick () {
    const { isSuccess, error } = await globalActions.shareFunnel.import({ token, projectId: selectedProject?.id, domainId: selectedDomain?.id })

    if (isSuccess) {
      handleClose()
      router.push(`/projects/${selectedProject?.slug}/funnels`)
      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Funnels', ...error },
      })
      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <>
      <Modal.Title className="text-heading font-bold" size={Sizes.BASE}>{t('title')}</Modal.Title>
      <p className='text-sm text-subtitle font-bold'>{t('projectName')} {selectedProject?.name || projectName}</p>
      <Modal.Subtitle className="!text-subtitle mt-6">
        {t('description')}
      </Modal.Subtitle>

      <ul className='flex flex-col gap-3 mt-6 max-h-[246px] overflow-y-auto pr-2'>
        {(allDomains || []).filter(domain => domain.projectId === selectedProject?.id).map((domain) => {
          const isAvailable = ['connected'].includes(domain.status)

          return (
            <li key={domain.id}>
            <button
              className={cn(
                'w-full py-3.5 pl-4 pr-2 border border-solid border-details-outline rounded-lg text-left disabled:opacity-50 disabled:cursor-none',
                { 'bg-details-focus border-primary-max': selectedDomain?.id === domain.id },
              )}
              onClick={() => globalActions.shareFunnel.setDomain(domain)}
              disabled={!isAvailable}
            >
              <div className='flex items-center gap-4'>
                <RadioGroup value={selectedDomain?.id}>
                  <RadioGroup.Option value={domain.id} className='cursor-pointer'>
                  {({ checked }) => (
                    <div className='flex gap-2'>
                      <div className={checked ? 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-primary-max' : 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#D7D9DC]'}>
                        {
                          checked && <span className='flex items-center justify-center w-5 h-5 rounded-full'>
                            <i className='block w-[10px] h-[10px] rounded-full bg-primary-max'></i>
                          </span>
                        }
                      </div>
                    </div>
                  )}
                  </RadioGroup.Option>
                </RadioGroup>
                <div>
                  <p className='text-sm font-bold text-heading mb-1'>{domain.name}</p>
                  { isAvailable ? <Badge colorScheme="green">{t('available')}</Badge> : <Badge colorScheme="red">{t('unavailable')}</Badge>}
                </div>
              </div>
            </button>
          </li>
          )
        })}
      </ul>

      <Modal.Footer>
          <Button
            disabled={!selectedDomain}
            className="min-w-[168px]"
            onClick={handleClick}
          >
            {t('link')}
          </Button>
          <Button className="min-w-[168px]" variant='outlined' onClick={handleClick}>
          {t('linkLater')}
          </Button>
        </Modal.Footer>
        <ExceededModal />
    </>
  )
}
