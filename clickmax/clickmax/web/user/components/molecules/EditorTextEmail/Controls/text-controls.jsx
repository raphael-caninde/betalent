import { useTranslations } from 'next-intl'
import { IconSize } from './shared-controls'
import { Icons } from '@/components/atoms'

export function getTextStyleControls () {
  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Text.Styles')

  return [
    { typeControl: 'h1', text: t('title'), title: t('title') },
    { typeControl: 'h2', text: t('subtitle'), title: t('subtitle') },
    { typeControl: 'paragraph', text: t('body'), title: t('body') },
    {
      typeControl: 'customNodeText',
      text: t('small'),
      title: t('small'),
      styleProps: 'font-size: 12px; display: block;',
    },
  ]
}

export function getTextAlignControls () {
  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Text.Align')

  return [
    {
      typeControl: 'alignLeft',
      title: t('left'),
      icon: <Icons.TextLeft width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignCenter',
      title: t('center'),
      icon: <Icons.TextCenter width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignRight',
      title: t('right'),
      icon: <Icons.TextRight width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignJustify',
      title: t('justify'),
      icon: <Icons.TextJustify width={IconSize.lg} height={IconSize.lg} />,
    },
  ]
}

export function getListControls () {
  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Text.List')

  return [
    {
      typeControl: 'orderedList',
      title: t('ordered'),
      icon: <Icons.OrderedList width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'bulletList',
      title: t('unordered'),
      icon: <Icons.UnorderedList width={IconSize.lg} height={IconSize.lg} />,
    },
  ]
}
