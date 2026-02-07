import { IconSize } from '@/features/workflow/setup-email/model/controls/shared-controls'
import type { EditorControl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import i18n from '@/shared/lib/i18n'
import {
  OrderedList,
  TextCenter,
  TextJustify,
  TextLeft,
  TextRight,
  UnorderedList,
} from '@/shared/ui/icons'

export function getTextSizeControls() {
  const styles = i18n.t('workflowFeatures.setupEmail.controls.text.styles')

  return [
    { typeControl: 'h1', text: styles.title, title: styles.title },
    { typeControl: 'h2', text: styles.subtitle, title: styles.subtitle },
    { typeControl: 'paragraph', text: styles.body, title: styles.body },
    {
      typeControl: 'customNodeText',
      text: styles.small,
      title: styles.small,
      styleProps: 'font-size: 12px; display: block;',
    },
  ] satisfies EditorControl[]
}

export function getTextAlignControls() {
  const align = i18n.t('workflowFeatures.setupEmail.controls.text.align')

  return [
    {
      typeControl: 'alignLeft',
      title: align.left,
      icon: <TextLeft width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignCenter',
      title: align.center,
      icon: <TextCenter width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignRight',
      title: align.right,
      icon: <TextRight width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'alignJustify',
      title: align.justify,
      icon: <TextJustify width={IconSize.lg} height={IconSize.lg} />,
    },
  ] satisfies EditorControl[]
}

export function getListControls() {
  const lists = i18n.t('workflowFeatures.setupEmail.controls.text.lists')

  return [
    {
      typeControl: 'orderedList',
      title: lists.ordered,
      icon: <OrderedList width={IconSize.lg} height={IconSize.lg} />,
    },
    {
      typeControl: 'bulletList',
      title: lists.unordered,
      icon: <UnorderedList width={IconSize.lg} height={IconSize.lg} />,
    },
  ] satisfies EditorControl[]
}
