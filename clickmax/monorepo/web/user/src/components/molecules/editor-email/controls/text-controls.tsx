import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import type { EditorControl } from '../controllers/email-editor-helpers'
import { IconSize } from './shared-controls'

export function getTextSizeControls() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Text.Styles', {
    returnObjects: true,
  })

  return [
    { typeControl: 'h1', text: t.title, title: t.title },
    { typeControl: 'h2', text: t.subtitle, title: t.subtitle },
    { typeControl: 'paragraph', text: t.body, title: t.body },
    {
      typeControl: 'customNodeText',
      text: t.small,
      title: t.small,
      styleProps: 'font-size: 12px; display: block;',
    },
  ] satisfies EditorControl[]
}

export function getTextAlignControls() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Text.Align', {
    returnObjects: true,
  })

  return [
    {
      typeControl: 'alignLeft',
      title: t.left,
      icon: <Icons.TextLeft width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignCenter',
      title: t.center,
      icon: <Icons.TextCenter width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignRight',
      title: t.right,
      icon: <Icons.TextRight width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignJustify',
      title: t.justify,
      icon: <Icons.TextJustify width={IconSize.lg} height={IconSize.lg} />,
    },
  ] satisfies EditorControl[]
}

export function getListControls() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Text.Lists', {
    returnObjects: true,
  })

  return [
    {
      typeControl: 'orderedList',
      title: t.ordered,
      icon: <Icons.OrderedList width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'bulletList',
      title: t.unordered,
      icon: <Icons.UnorderedList width={IconSize.lg} height={IconSize.lg} />,
    },
  ] satisfies EditorControl[]
}
