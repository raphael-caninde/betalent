import { Icons, Input, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { cn } from '@/shared/lib/classnames'

export const HelpUtmModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Leads.Analytics.UtmModal', {
    returnObjects: true,
  })

  const [utmSource, setUtmSource] = useState('')
  const [utmCampaign, setUtmCampaign] = useState('')
  const [utmMedia, setUtmMedia] = useState('')
  const [utmContent, setUtmContent] = useState('')
  const [utmTracker, setUtmTracker] = useState('')
  const [customUtmSource, setCustomUtmSource] = useState('')

  const utmSourceOptions = [
    { id: 1, value: 'whatsapp' },
    { id: 2, value: 'telegram' },
    { id: 3, value: 'instagram' },
    { id: 4, value: 'facebook' },
    { id: 5, value: 'email' },
    { id: 6, value: 'others' },
  ]

  const translatedUtmSourceOptions = utmSourceOptions.map((option) => ({
    id: option.id,
    name: t.card.options[option.value as keyof typeof t.card.options],
    value: option.value,
  }))

  const handleOpenChange = () => {
    close()
    setUtmCampaign('')
    setUtmMedia('')
    setUtmContent('')
    setUtmTracker('')
    setUtmSource('')
    setCustomUtmSource('')
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleOpenChange}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="max-h-[900px] min-w-[70%] overflow-auto">
          <div className="relative flex flex-col gap-4 p-10">
            <button
              type="button"
              onClick={handleOpenChange}
              className="absolute top-5 right-5 cursor-pointer rounded-full border border-gray-900 p-2"
            >
              <Icons.Close className="stroke-gray-900" />
            </button>
            <div className="flex gap-8">
              <div className="flex flex-col gap-4">
                <p className="font-semibold text-[#1D0092] text-[12px]">{t.createUtm}</p>
                <h1 className="max-w-[591px] font-semibold text-[40px] leading-[48px]">
                  {t.title}
                </h1>
                <p className="max-w-[650px] font-semibold text-[22px] text-black-base">
                  {t.subtitle}
                </p>
              </div>
              <div>
                <img src="/images/utm/utm-illustration.png" alt="UTM" width={384} height={301} />
              </div>
            </div>
            <div className="flex gap-10">
              <div className="flex flex-col gap-6">
                <p className="max-w-[420px] font-semibold text-[24px] text-black-base leading-[33.6px]">
                  {t.subtitle2}
                </p>
                <p className="max-w-[357px] font-semibold text-[18px] text-gray-600">
                  {t.subtitle3}
                </p>
              </div>
              <div className="mt-12 flex min-h-[453px] min-w-[574px] items-center justify-center rounded-lg bg-[#F8F9FA]">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-5">
                    <p className="min-w-[140px] font-semibold text-[18px]">{t.card.source}</p>
                    <Select.Root
                      items={translatedUtmSourceOptions}
                      onSelectedItemChange={({ selectedItem }) => {
                        if (selectedItem) {
                          setUtmSource(selectedItem.value)
                          if (selectedItem.value !== 'others') {
                            setCustomUtmSource('')
                          }
                        }
                      }}
                    >
                      <div className="menu-scroll relative w-full">
                        <Select.Button
                          placeholder={t.card.selectPlaceholder}
                          className={cn(
                            'flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] bg-white p-6 text-sm',
                          )}
                        >
                          {({ isOpen, selectedItem, placeholder }) => {
                            return (
                              <>
                                <p className="font-medium text-sm">
                                  {selectedItem ? selectedItem?.value : placeholder}
                                </p>
                                {
                                  <Icons.ArrowDown
                                    width={16}
                                    height={16}
                                    className={cn(
                                      'stroke-[#565C61]',
                                      !isOpen
                                        ? 'rotate-0 transition-transform'
                                        : 'rotate-180 transition-transform',
                                    )}
                                  />
                                }
                              </>
                            )
                          }}
                        </Select.Button>
                        <Select.List className="mt-2 max-h-[250px] rounded-3xl border bg-white p-0">
                          {({ highlightedIndex, getItemProps, items }) =>
                            items.map((item, index) => (
                              <li
                                className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                                key={item.value}
                                data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                                {...getItemProps({
                                  item: { id: item.value, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="font-semibold text-heading text-sm">{item.value}</p>
                                </div>
                              </li>
                            ))
                          }
                        </Select.List>
                      </div>
                    </Select.Root>
                  </div>
                  {utmSource === 'others' && (
                    <div className="flex self-end">
                      <Input.Field
                        placeholder={t.card.othersPlaceholder}
                        className="min-w-[252px]"
                        onChange={(e) => setCustomUtmSource(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-5">
                    <p className="min-w-[140px] font-semibold text-[18px]">{t.card.campaign}</p>
                    <Input.Field
                      placeholder={t.card.campaignPlaceholder}
                      className="min-w-[252px]"
                      onChange={(e) => setUtmCampaign(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-5">
                    <p className="min-w-[140px] font-semibold text-[18px]">{t.card.media}</p>
                    <Input.Field
                      placeholder={t.card.mediaPlaceholder}
                      className="min-w-[252px]"
                      onChange={(e) => setUtmMedia(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-5">
                    <p className="min-w-[140px] font-semibold text-[18px]">{t.card.content}</p>
                    <Input.Field
                      placeholder={t.card.contentPlaceholder}
                      className="min-w-[252px]"
                      onChange={(e) => setUtmContent(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-5">
                    <p className="min-w-[140px] font-semibold text-[18px]">{t.card.tracker}</p>
                    <Input.Field
                      placeholder={t.card.trackerPlaceholder}
                      className="min-w-[252px]"
                      onChange={(e) => setUtmTracker(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-center gap-4">
              <h3 className="font-semibold text-[24px] text-black-base">{t.yourLink}</h3>
              <div className="flex w-full items-center justify-center rounded-lg bg-[#F8F9FA] px-2 py-6">
                <p className="break-all font-semibold text-[#363940] text-[18px]">
                  http://seulink/?utm_source=
                  <span className="text-[#3F11F5]">
                    {utmSource === 'others' ? customUtmSource || 'XXX' : utmSource || 'XXX'}
                  </span>
                  &utm_campaign=
                  <span className="text-[#3F11F5]">{utmCampaign !== '' ? utmCampaign : 'XXX'}</span>
                  &utm_media=
                  <span className="text-[#3F11F5]">{utmMedia !== '' ? utmMedia : 'XXX'}</span>
                  &utm_content=
                  <span className="text-[#3F11F5]">{utmContent !== '' ? utmContent : 'XXX'}</span>
                  &utm_tracker=
                  <span className="text-[#3F11F5]">{utmTracker !== '' ? utmTracker : 'XXX'}</span>
                </p>
              </div>
              <p className="mt-8 max-w-[545px] text-center font-semibold text-[18px] text-gray-600">
                {t.yourLinkSubtitle1} <span className="text-[#3F11F5]">XXX</span>{' '}
                {t.yourLinkSubtitle2}
              </p>
            </div>
            <div className="mt-16 flex min-h-[862px] min-w-[1098px] justify-center rounded-xl bg-[#0E0E12] p-20">
              <div className="flex flex-col items-center gap-12">
                <p className="max-w-[506px] text-center font-semibold text-[#F8F9FA] text-[24px] leading-[33.6px]">
                  {t.videoTitle}
                </p>
                <iframe
                  title="video"
                  width="881px"
                  height="531px"
                  className="rounded-xl object-cover"
                  src="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=09aea72e-3f0d-4bec-80fe-bc07baa3980b"
                />
              </div>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
