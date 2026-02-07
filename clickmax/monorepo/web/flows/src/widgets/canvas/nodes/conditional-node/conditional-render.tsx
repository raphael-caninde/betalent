import type {
  BelongsToListConditionalStep,
  Conditional,
  ConditionalInputStep,
  MatchLeadAttributeConditionalStep,
  MatchOfferConditionalStep,
  MatchReplyConditionalStep,
  MatchStateVariableConditionalStep,
  PageVisitedConditionalStep,
  TagAppliedConditionalStep,
} from '@clickmax/flows-sdk'
import { Fragment } from 'react/jsx-runtime'
import { useTranslation } from 'react-i18next'
import { ConditionalType } from '@/features/workflow/setup-conditional/ui/conditional-form'
import { useStepContactList } from '@/features/workflow/step-base/model/step-data/use-step-contact-list'
import { useStepTagList } from '@/features/workflow/step-base/model/step-data/use-step-tag-list'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { LeadAttributes } from '@/shared/lib/lead-attributes'

function TagAppliedData({ tagId }: TagAppliedConditionalStep) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.conditional.tagApplied',
  })

  const { data } = useStepTagList()
  const tag = data?.find((element) => element.id === tagId)

  return (
    <div className="max-w-48 font-bold text-[9px] text-black">
      {t('content', { value: tag?.name ?? t('placeholder') })}
    </div>
  )
}

function BelongsToListData({ listId }: BelongsToListConditionalStep) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.conditional.belongsToList',
  })
  const { data } = useStepContactList()
  const list = data.find((element) => element.id === listId)

  return (
    <div className="max-w-48 font-bold text-[9px] text-black">
      {t('content', { value: list?.name ?? t('placeholder') })}
    </div>
  )
}

function MatchLeadAttributeData(data: MatchLeadAttributeConditionalStep) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.conditional.matchLeadAttribute',
  })

  return (
    <div className="max-w-48 font-bold text-[9px] text-black">
      {t('attributeContent', {
        value: LeadAttributes[data.name] ?? t('attributePlaceholder'),
      })}
      <br />
      {t('valueContent', { value: data.value ?? t('valuePlaceholder') })}
    </div>
  )
}

function MatchOfferData(data: MatchOfferConditionalStep) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.conditional.matchOffer',
  })

  return (
    <div className="max-w-48 font-bold text-[9px] text-black">
      {t('content', { value: data?.productName ?? t('placeholder') })}
    </div>
  )
}

function MatchReplyData(data: MatchReplyConditionalStep) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.conditional.matchReply',
  })

  return (
    <div className="max-w-48 font-bold text-[9px] text-black">
      {t('content', { value: data?.responseValue ?? t('placeholder') })}
    </div>
  )
}

function MatchStateVariableData(data: MatchStateVariableConditionalStep) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.conditional.matchStateVariable',
  })

  return (
    <div className="max-w-48 font-bold text-[9px] text-black">
      {t('content', { value: data?.name ?? t('placeholder') })}
    </div>
  )
}

function PageVisitedData(data: PageVisitedConditionalStep) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.conditional.pageVisited',
  })

  return (
    <div className="max-w-48 font-bold text-[9px] text-black">
      {t('content', { value: data?.pageId ?? t('placeholder') })}
    </div>
  )
}

// Mapeamento de tipos condicionais para componentes de renderização
const conditionalComponents: Record<
  Conditional['type'],
  ({ conditional }: { conditional: Conditional }) => React.JSX.Element
> = {
  tagApplied: ({ conditional }) => (
    <TagAppliedData {...(conditional as TagAppliedConditionalStep)} />
  ),
  belongsToList: ({ conditional }) => (
    <BelongsToListData {...(conditional as BelongsToListConditionalStep)} />
  ),
  matchLeadAttribute: ({ conditional }) => (
    <MatchLeadAttributeData {...(conditional as MatchLeadAttributeConditionalStep)} />
  ),
  matchOffer: ({ conditional }) => (
    <MatchOfferData {...(conditional as MatchOfferConditionalStep)} />
  ),
  matchReply: ({ conditional }) => (
    <MatchReplyData {...(conditional as MatchReplyConditionalStep)} />
  ),
  matchStateVariable: ({ conditional }) => (
    <MatchStateVariableData {...(conditional as MatchStateVariableConditionalStep)} />
  ),
  pageVisited: ({ conditional }) => (
    <PageVisitedData {...(conditional as PageVisitedConditionalStep)} />
  ),
}

export function ConditionalNodeDataRender({ mode, statements }: ConditionalInputStep) {
  const { t } = useLocalTranslation('nodes.conditional')
  return (
    <div className="pb-2">
      {statements.map((conditional, index) => {
        const Component = conditionalComponents[conditional.type]

        if (!Component) return null

        return (
          <Fragment key={index}>
            {index > 0 && (
              <div className="flex items-center">
                <span className="block h-[1px] w-full bg-gray-300" />
                <span className="block h-3 w-6 min-w-6 rounded-lg bg-[#0000FF] text-center font-semibold text-[9px] text-white leading-[9px]">
                  {t(mode)}
                </span>
                <span className="block h-[1px] w-full bg-gray-300" />
              </div>
            )}
            <div className="py-1">
              <h3 className="font-semibold text-[9px] text-gray-500">
                {ConditionalType[conditional.type]}
              </h3>
              <Component conditional={conditional} />
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
