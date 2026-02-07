import pageTypes from '@clickmax/config/pageTypes.js'
import { useSnapshot } from 'valtio'
import { useEffect, useState } from 'react'

import { Button } from '@/components/atoms'
import { Modal, PageCard, SideTabItem } from '@/components/molecules'
import { globalActions, globalStore } from '@/store'
import { Modals } from '@/constants'
import { countTemplates } from '@/utils/countTemplates'
import { useTranslations } from 'next-intl'
import { filterPageCards, pageCardNameSort } from '@/utils/pageCardFuncs'

export default function PageTemplates ({ handleClose }) {
  const t = useTranslations('Pages.Recreate')
  const t2 = useTranslations('PageTypes')

  const tabs = [
    { name: t('all'), value: 'Minhas Páginas' },
  ]

  const tabs2 = [
    { name: t('all2'), value: 'Todos' },
    ...Object.entries(pageTypes).map(([key, value]) => ({
      name: t2(key),
      value,
    })),
  ]

  const {
    page: {
      listTemplates,
      recreate: { selectedTemplate },
    },
    modal: { info },
  } = useSnapshot(globalStore)
  const [selectedTab, setSelectedTab] = useState('Todos')

  useEffect(() => {
    globalActions.page.listTemplates()
  }, [])

  const templates = [
    { id: 'blank', blank: true, type: 'blank' },
    ...listTemplates.data,
  ]

  async function handleClick () {
    globalActions.modal.open({ id: Modals.CONFIRM_RECREATE_PAGE, info })
  }

  return (
    <>
      <div className="px-6 py-7 border-b border-b-details-line">
        <Modal.Title>{t('title')}</Modal.Title>
      </div>

      <div className="fixed p-[12px] pt-[24px] border-r border-r-details-line w-full max-w-[304px] h-auto max-h-[inherit] overflow-auto">
        <p className="text-[ #363940] font-semibold text-lg leading-7">
          {t('myPages')}
        </p>

        <ul className="mt-3">
          {tabs.map((props) => {
            const { value } = props
            const selected = value === selectedTab
            const count = countTemplates(value, templates)

            return (
              <SideTabItem
                key={value}
                selected={selected}
                count={count}
                onClick={() => {
                  if (value === selectedTab) {
                    return
                  }

                  setSelectedTab(value)
                  globalActions.page.setSelectedTemplate(null)
                }}
                {...props}
              />
            )
          })}
        </ul>

        <p className="text-[ #363940] font-semibold text-lg leading-7 mt-5">
          {t('templates')}
        </p>

        <ul className="mt-3">
          {tabs2.map((props) => {
            const { value } = props
            const selected = value === selectedTab
            const count = countTemplates(value, templates)

            return (
              <SideTabItem
                key={value}
                selected={selected}
                count={count}
                onClick={() => {
                  if (value === selectedTab) {
                    return
                  }

                  setSelectedTab(value)
                  globalActions.page.setSelectedTemplate(null)
                }}
                {...props}
              />
            )
          })}
        </ul>
      </div>

      <div className="ml-[304px] py-8 px-6 h-full max-h-[calc(100%-160px)] overflow-y-auto">
        <ul className="w-full flex flex-wrap gap-6">
          {filterPageCards(templates, selectedTab)
            .sort(pageCardNameSort)
            .map((template) => {
              const { id, blank } = template
              const _id = blank ? 'blank' : id

              const selected = selectedTemplate?.id === _id

              function onClick () {
                globalActions.page.setSelectedTemplate({
                  ...template,
                  id: _id,
                })
              }

              return (
                <PageCard
                  {...template}
                  key={id}
                  selected={selected}
                  onSelect={onClick}
                />
              )
            })}
        </ul>
      </div>

      <div className="fixed bottom-0 w-full px-6 py-4 bg-white border-t border-t-details-line">
        <div className="flex gap-6 justify-end w-full">
          <Button className="btn-outlined" onClick={handleClose}>
            {t('cancel')}
          </Button>
          <Button
            className="btn-primary"
            disabled={!selectedTemplate}
            onClick={handleClick}
          >
            {t('save')}
          </Button>
        </div>
      </div>
    </>
  )
}
