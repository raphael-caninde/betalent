import { useTranslation } from 'react-i18next'
import { useUserQuery } from '@/entities/user/model/use-user-query'
import { cn } from '@/shared/lib/classnames'
import type { ConditionalNode, ProductNode } from '@/shared/model/node-contracts'

export type Tab = ProductNode['type'] | ConditionalNode['type']

interface TabSelectorProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

const TabSelector = ({ activeTab, onTabChange }: TabSelectorProps) => {
  const { data: user } = useUserQuery()
  const { t } = useTranslation()

  const options = [
    { label: t('chooseConditional.tab.product'), value: 'product' },
    ...(user?.profile.flags?.conditionalFlowEnabled
      ? [
          {
            label: t('chooseConditional.tab.conditional'),
            value: 'conditional',
          },
        ]
      : []),
  ]

  return (
    <div className="w-full">
      <div className="relative flex overflow-clip bg-transparent">
        {options.map((option) => (
          <button
            type="button"
            key={option.value}
            className={cn(
              '@apply relative flex w-[199px] cursor-pointer justify-center rounded-ss-3xl rounded-se-[23px] border-t bg-[#F4F5F5] py-[21px] text-center font-plus-jakarta-sans font-semibold text-lg text-slate-9 leading-[100%] tracking-tighter shadow-tab-item after:absolute after:top-[31px] after:right-[-26px] after:z-10 after:h-[66px] after:w-[82px] after:rotate-[65deg] after:border-[#0e121b0d] after:bg-[#F4F5F5] after:shadow-[1px_-0.2px_0.3px_0px_rgba(14,_18,_27,_0.1)] after:content-[""] data-[state="false"]:shadow-[1px_-0.2px_0.3px_0px_rgba(14,_18,_27,_0.1)]',
              {
                'bg-[#FAFAFA] text-slate-12 after:right-[-27px] after:bg-[#FAFAFA]':
                  activeTab === option.value,
              },
            )}
            onClick={() => onTabChange(option.value as Tab)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default TabSelector
