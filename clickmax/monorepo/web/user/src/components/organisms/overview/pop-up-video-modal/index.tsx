import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useUpdateProfileMutation } from '@/services/user/use-user-mutations'
import { useUserQuery } from '@/services/user/use-user-query'

export const PopUpVideoClickmaxModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('Overview.PopUpVideoModal', {
    returnObjects: true,
  })

  const [isViewModalVideoClickmax, setIsViewModalVideoClickmax] = useState<boolean>(false)

  const { data: profile } = useUserQuery()

  const { mutateAsync: updateProfile } = useUpdateProfileMutation()

  const handleCheckboxChange = () => {
    if (profile) {
      updateProfile({
        ...profile,
        name: `${profile.profile.firstName} ${profile.profile.lastName}`,
        birthDate: profile.profile.birthDate
          ? new Date(profile.profile.birthDate).toISOString()
          : undefined,
        configs: {
          ...(profile?.profile.configs || {}),
          isViewModalVideoClickmax: !isViewModalVideoClickmax,
        },
      })
    }
  }

  const handleViewPlans = () => {
    close()
    navigate({ to: `/${orgSlug}/settings/profile/plans` })
  }

  const { orgSlug } = useRouterHook()

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="max-h-[95vh] min-w-[310px] max-w-[310px] overflow-y-auto p-4 md:min-w-[600px] md:max-w-[600px] md:p-8 lg:min-w-[672px] lg:max-w-[672px]">
          <div className="relative flex w-full flex-col items-center gap-4 md:gap-8">
            <Modal.Cancel className="absolute top-0 right-0 outline-none focus:outline-none md:top-4 md:right-4">
              <Icons.Close onClick={close} />
            </Modal.Cancel>
            <div className="flex w-full max-w-[492px] flex-col gap-4 text-center">
              <p className="font-bold text-[#1F2123] text-xl md:text-3xl">{t.title}</p>
              <p className="font-normal text-[#565C61] text-base leading-normal md:text-lg">
                {t.description}
              </p>
            </div>

            <iframe
              title="reel"
              className="h-full min-h-auto w-full rounded-md md:min-h-[333px]"
              src="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=c2e4910f-f42e-4670-a7d8-0b1226ccd51d"
              frameBorder="0"
              allowFullScreen
              allow="fullscreen"
            />

            {profile?.access?.features?.plan_type === 'freemium' && (
              <div className="flex w-full flex-col justify-center gap-4 md:gap-8">
                <div className="w-full rounded-xl bg-gradient-to-r from-[#03A0F0] to-[#03A0F000] p-[1px]">
                  <div className="flex items-start gap-3 rounded-xl bg-white p-4">
                    <IconsAtoms.AlertCircle className="mt-2" />
                    <div>
                      <p className="pb-2 font-medium text-[#00AEFF] text-sm">{t.alert}</p>
                      <ul className="list-disc space-y-1 pl-5 font-semibold text-[#697077] text-sm">
                        <li>{t.project}</li>
                        <li>{t.funnel}</li>
                        <li>{t.pages}</li>
                        <li>{t.products}</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Button
                    colorScheme="black"
                    onClick={close}
                    className="gradient-header-button-selected flex min-w-[208px] items-center gap-4"
                  >
                    <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                      {t.init}
                    </p>
                  </Button>
                  <Button
                    onClick={handleViewPlans}
                    className="flex min-w-[208px] items-center gap-4"
                  >
                    <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                      {t.viewPlans}
                    </p>

                    <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-1">
                      <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
                    </div>
                  </Button>
                </div>
              </div>
            )}

            <button
              type="button"
              className="flex cursor-pointer items-center gap-1 font-normal text-[#1F2123] text-base"
              onClick={() => {
                setIsViewModalVideoClickmax(!isViewModalVideoClickmax)
                handleCheckboxChange()
              }}
            >
              <Checkbox
                checked={isViewModalVideoClickmax}
                onCheckedChange={(checked) => {
                  const newValue = checked === true
                  setIsViewModalVideoClickmax(newValue)
                  handleCheckboxChange()
                }}
              />
              <span className="underline">{t.cancel}</span>
            </button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
