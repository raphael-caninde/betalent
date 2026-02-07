import { Tabs } from '@clickmax/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useGetLeadByIdQuery } from '@/services/crm/use-crm-query'
import { LeadActivity } from '../lead-activity'
import { LeadAddressCard } from '../lead-info/lead-address-card'
import { LeadDetailCard } from '../lead-info/lead-detail-card'
import { LeadListCard } from '../lead-info/lead-list-card'
import { LeadTagCard } from '../lead-info/lead-tag-card'
import { LeadUTMCard } from '../lead-info/lead-utm-cad'
import { LeadProducts } from '../lead-products'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body', { returnObjects: true })

  const [selectedTab, setSelectedTab] = useState<'sales' | 'history'>('sales')
  const { leadId } = useRouterHook()

  const { data: leadData } = useGetLeadByIdQuery(leadId)

  return (
    <div className="flex w-full flex-col gap-6 lg:flex-row">
      <div className="flex w-[429px] min-w-[429px] flex-col gap-4 p-4">
        <LeadDetailCard lead={leadData} />
        <LeadAddressCard lead={leadData} />
        <LeadTagCard lead={leadData} />
        <LeadListCard lead={leadData} />
        <LeadUTMCard lead={leadData} />
      </div>

      <div className="flex w-full flex-1 flex-col gap-6 lg:w-[calc(100%-429px-24px)]">
        <Tabs.TabsGroup>
          <Tabs.TabsGroup>
            <Tabs.TabItem active={selectedTab === 'sales'}>
              <button
                type="button"
                onClick={() => {
                  setSelectedTab('sales')
                }}
              >
                {t.tabs.purchases}
              </button>
            </Tabs.TabItem>
            <Tabs.TabItem active={selectedTab === 'history'} className="w-[276px]">
              <button
                type="button"
                onClick={() => {
                  setSelectedTab('history')
                }}
              >
                {t.tabs.history}
              </button>
            </Tabs.TabItem>
          </Tabs.TabsGroup>
        </Tabs.TabsGroup>

        <div className="flex w-full flex-col gap-6 rounded-b-3xl bg-[#fcfcfdcc] p-6 shadow-lead-container">
          {selectedTab === 'sales' ? (
            <LeadProducts leadId={leadId} />
          ) : (
            <LeadActivity leadId={leadId} />
          )}
        </div>
      </div>
    </div>
  )
}
