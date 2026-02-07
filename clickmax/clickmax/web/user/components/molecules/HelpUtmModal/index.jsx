'use client'

import { Icons } from '@/components/atoms'
import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { cn } from '@/utils/classnames'
import { Input, Select } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { useSnapshot } from 'valtio'

export default function HelpUtmModal () {
  const [utmSource, setUtmSource] = useState('')
  const [utmCampaign, setUtmCampaign] = useState('')
  const [utmMedia, setUtmMedia] = useState('')
  const [utmContent, setUtmContent] = useState('')
  const [utmTracker, setUtmTracker] = useState('')
  const [customUtmSource, setCustomUtmSource] = useState('')
  const { modal: { id } } = useSnapshot(globalStore)

  const t = useTranslations('Leads.Analytics.UtmModal')

  const utmSourceOptions = [
    { id: 1, value: 'whatsapp' },
    { id: 2, value: 'telegram' },
    { id: 3, value: 'instagram' },
    { id: 4, value: 'facebook' },
    { id: 5, value: 'email' },
    { id: 6, value: 'others' }
  ]

  const translatedUtmSourceOptions = utmSourceOptions.map(option => ({
    id: option.id,
    name: t(`card.options.${option.value}`),
    value: option.value
  }))

  const handleOpenChange = () => {
    modalActions.close()
    setUtmCampaign('')
    setUtmMedia('')
    setUtmContent('')
    setUtmTracker('')
    setUtmSource('')
    setCustomUtmSource('')
  }

  return (
    <Modal open={id === Modals.HELP_UTM} onOpenChange={handleOpenChange}>
      <Modal.Body className="sm:max-w-[1276px]">
        <Modal.Content className="flex flex-col gap-4 p-10 relative">
          <button
            onClick={handleOpenChange}
            className="absolute top-5 right-5 cursor-pointer border border-gray-900 rounded-full p-2"
          >
            <Icons.Close className="stroke-gray-900" />
          </button>
          <div className="flex gap-8">
            <div className="flex flex-col gap-4">
              <p className="text-[#1D0092] text-[12px] font-semibold">
                {t('createUtm')}
              </p>
              <h1 className="max-w-[591px] text-[40px] font-semibold leading-[48px]">
                {t('title')}
              </h1>
              <p className="text-black-base text-[22px] font-semibold max-w-[650px]">
                {t('subtitle')}
              </p>
            </div>
            <div>
              <Image src="/images/utm/utm-illustration.png" alt="UTM" width={384} height={301}/>
            </div>
          </div>
          <div className="flex gap-10">
            <div className="flex flex-col gap-6">
              <p className="text-black-base text-[24px] font-semibold max-w-[420px] leading-[33.6px]">
                {t('subtitle2')}
              </p>
              <p className="text-gray-600 text-[18px] font-semibold max-w-[357px]">
                {t('subtitle3')}
              </p>
            </div>
            <div className="bg-[#F8F9FA] rounded-lg min-w-[574px] min-h-[453px] flex justify-center items-center mt-12">
              <div className="flex flex-col gap-4">
                <div className='flex items-center gap-5'>
                <p className="text-[18px] font-semibold min-w-[140px]">
                  {t('card.source')}
                </p>
               <Select.Root
              items={translatedUtmSourceOptions}
              onSelectedItemChange={({ selectedItem }) => {
                setUtmSource(selectedItem.value)
                if (selectedItem.value !== 'others') {
                  setCustomUtmSource('')
                }
              }}
            >
              <div className="relative menu-scroll w-full">
                <Select.Button
                  placeholder={t('card.selectPlaceholder')}
                  className={cn(
                    'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 bg-white'
                  )}
                >
                  {({ isOpen, selectedItem, placeholder }) => {
                    return (
                      <>
                        <p className="text-sm font-medium">
                          {selectedItem
                            ? selectedItem?.name
                            : placeholder}
                        </p>
                        {
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-subtitle',
                              !isOpen
                                ? 'rotate-0 transition-transform'
                                : 'rotate-180 transition-transform'
                            )}
                          />
                        }
                      </>
                    )
                  }}
                </Select.Button>
                <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                  {({ highlightedIndex, getItemProps, items }) => (
                    <>
                      {items.map((item, index) => (
                        <li
                          className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                          key={item.value}
                          data-state={
                            highlightedIndex === index
                              ? 'selected'
                              : 'unselected'
                          }
                          {...getItemProps({
                            item: { id: item.name, value: item.value },
                            index,
                          })}
                        >
                          <div className="w-full text-start">
                            <p className="text-heading text-sm font-semibold">
                              {item.name}
                            </p>
                          </div>
                          {item.active && (
                            <Icons.CheckCircle
                              width={16}
                              height={16}
                              className="fill-primary-500"
                            />
                          )}
                        </li>
                      ))}
                    </>
                  )}
                </Select.List>
              </div>
            </Select.Root>
                </div>
                {utmSource === 'others' && (
                  <div className='flex self-end'>
                 <Input.Field
                  placeholder={t('card.othersPlaceholder')}
                  className='min-w-[252px]'
                  onChange={e => setCustomUtmSource(e.target.value)}
                />
              </div>
                )}
              <div className="flex items-center gap-5">
                <p className="text-[18px] font-semibold min-w-[140px]">
                    {t('card.campaign')}
                  </p>
                  <Input.Field
                    placeholder={t('card.campaignPlaceholder')}
                    className='min-w-[252px]'
                    onChange={e => setUtmCampaign(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-5">
                  <p className="text-[18px]  font-semibold min-w-[140px]">
                    {t('card.media')}
                  </p>
                  <Input.Field
                    placeholder={t('card.mediaPlaceholder')}
                    className='min-w-[252px]'
                    onChange={e => setUtmMedia(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-5">
                  <p className="text-[18px] font-semibold min-w-[140px]">
                    {t('card.content')}
                  </p>
                  <Input.Field
                    placeholder={t('card.contentPlaceholder')}
                    className='min-w-[252px]'
                    onChange={e => setUtmContent(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-5">
                  <p className="text-[18px] font-semibold min-w-[140px]">
                    {t('card.tracker')}
                  </p>
                  <Input.Field
                    placeholder={t('card.trackerPlaceholder')}
                    className='min-w-[252px]'
                    onChange={e => setUtmTracker(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 items-center mt-12">
            <h3 className='text-black-base text-[24px] font-semibold'>{t('yourLink')}</h3>
            <div className="bg-[#F8F9FA] w-full py-6 px-2 flex justify-center items-center rounded-lg">
            <p className="text-[18px] font-semibold text-[#363940] break-all">
                http://seulink/?utm_source=<span className="text-[#3F11F5]">{utmSource === 'others' ? (customUtmSource || 'XXX') : (utmSource || 'XXX')}</span>&utm_campaign=<span className="text-[#3F11F5]">{utmCampaign !== '' ? utmCampaign : 'XXX'}</span>&utm_media=<span className="text-[#3F11F5]">{utmMedia !== '' ? utmMedia : 'XXX'}</span>&utm_content=<span className="text-[#3F11F5]">{utmContent !== '' ? utmContent : 'XXX'}</span>&utm_tracker=<span className="text-[#3F11F5]">{utmTracker !== '' ? utmTracker : 'XXX'}</span>
              </p>
            </div>
            <p className="text-gray-600 text-[18px] font-semibold max-w-[545px] mt-8 text-center">
              {t('yourLinkSubtitle1')} <span className='text-[#3F11F5]'>XXX</span> {t('yourLinkSubtitle2')}
            </p>
          </div>
          <div className="bg-[#0E0E12] min-w-[1098px] min-h-[862px] p-20 flex rounded-xl justify-center mt-16">
            <div className="flex flex-col gap-12 items-center">
              <p className="max-w-[506px] text-[24px] leading-[33.6px] text-center text-[#F8F9FA] font-semibold">
                {t('videoTitle')}
              </p>
              <iframe
                width="881px"
                height="531px"
                className="rounded-xl object-cover"
                src="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=09aea72e-3f0d-4bec-80fe-bc07baa3980b"
                />
            </div>
          </div>
        </Modal.Content>
      </Modal.Body>
    </Modal>
  )
}
