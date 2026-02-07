import { Badge, Button, Modal } from '@clickmax/ui'
import { Radio, RadioGroup } from '@headlessui/react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import useRouterHook from '@/hook/use-router'
import { useDomainListQuery } from '@/services/domains/use-domain-querys'
import { useImportFunnelMutation } from '@/services/funnels/use-funnel-mutation'
import { useChangeDefaultProjectMutation } from '@/services/projects/use-projects-mutations'
import { setDefaultProject } from '@/utils/set-default-project'
import { cn } from '../../../../shared/lib/classnames'
import { shareFunnelActions, shareFunnelStore } from '../../../../store/ducks/share-funnel'

export default function ChooseDomain({ handleClose }: { handleClose: () => void }) {
  const { t: translations } = useTranslation()
  const t = translations('ImportFunnel.ChooseDomain', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const {
    token,
    import: { projectName, project: selectedProject, domain: selectedDomain },
  } = useSnapshot(shareFunnelStore)

  const { setDomain } = useSnapshot(shareFunnelActions)

  const { data: allDomains } = useDomainListQuery({
    projectId: selectedProject?.id,
  })

  const {
    mutate: importFunnel,
    isSuccess: isSuccessFunnel,
    isPending: isPendingImportFunnel,
  } = useImportFunnelMutation()
  const { mutate: changeDefaultProject } = useChangeDefaultProjectMutation()

  function handleClick() {
    setDefaultProject(selectedProject?.slug, selectedProject?.id)
    changeDefaultProject(selectedProject?.slug || '')
    importFunnel({
      token: token || '',
      projectId: selectedProject?.id || '',
      domainId: selectedDomain?.id,
    })
  }

  useEffect(() => {
    if (isSuccessFunnel) {
      handleClose()
      window.location.href = `/${orgSlug}/creator/funnels`

      return
    }
  }, [handleClose, isSuccessFunnel, selectedProject?.slug])

  return (
    <>
      <Modal.Title className="font-bold text-heading">{t.title}</Modal.Title>
      <p className="font-bold text-sm text-subtitle">
        {t.projectName} {selectedProject?.name || projectName}
      </p>
      <p className="!text-subtitle mt-6"> {t.description}</p>

      <ul className="mt-6 flex max-h-[246px] flex-col gap-3 overflow-y-auto pr-2">
        {(allDomains?.data || [])
          .filter((domain) => domain.projectId === selectedProject?.id)
          .map((domain) => {
            const isAvailable = ['connected'].includes(domain.status)

            return (
              <li key={domain.id}>
                <button
                  type="button"
                  className={cn(
                    'w-full rounded-lg border border-details-outline border-solid py-3.5 pr-2 pl-4 text-left disabled:cursor-none disabled:opacity-50',
                    {
                      'border-primary-max bg-details-focus': selectedDomain?.id === domain.id,
                    },
                  )}
                  onClick={() => setDomain(domain)}
                  disabled={!isAvailable}
                >
                  <div className="flex items-center gap-4">
                    <RadioGroup value={selectedDomain?.id}>
                      <Radio value={domain.id} className="cursor-pointer">
                        {({ checked }) => (
                          <div className="flex gap-2">
                            <div
                              className={
                                checked
                                  ? 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-primary-max'
                                  : 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#D7D9DC]'
                              }
                            >
                              {checked && (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full">
                                  <i className="block h-[10px] w-[10px] rounded-full bg-primary-max" />
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </Radio>
                    </RadioGroup>
                    <div>
                      <p className="mb-1 font-bold text-heading text-sm">{domain.name}</p>
                      {isAvailable ? (
                        <Badge colorScheme="green">{t.available}</Badge>
                      ) : (
                        <Badge colorScheme="red">{t.unavailable}</Badge>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            )
          })}
      </ul>

      <div className="mt-6 flex justify-end gap-4">
        <Button
          disabled={!selectedDomain}
          className="min-w-[168px]"
          onClick={handleClick}
          isLoading={isPendingImportFunnel}
        >
          {t.link}
        </Button>
        <Button
          className="min-w-[168px]"
          variant="outlined"
          onClick={handleClick}
          isLoading={isPendingImportFunnel}
        >
          {t.linkLater}
        </Button>
      </div>
    </>
  )
}
