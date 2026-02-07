import type { RichTextEditorAction } from 'grapesjs'
import {
  colorIsTransparent,
  createCustomSpan,
  getForeColor,
  getHiliteColor,
  inheritStyles,
  isCustomSpan,
  type PreservableStyle,
} from './helpers'

export interface CustomRteAction extends Partial<RichTextEditorAction> {
  name: string
  order: number
}

export const bold: CustomRteAction = {
  name: 'bold',
  order: 1,
  attributes: { title: 'Negrito' },
  icon: `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M7 6H12.875C14.5319 6 15.875 7.34315 15.875 9V9C15.875 10.6569 14.5319 12 12.875 12H7V6Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M7 12H14C15.6569 12 17 13.3431 17 15V15C17 16.6569 15.6569 18 14 18H7V12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  `,
  state(rte) {
    const selection = rte.selection()
    const element = selection?.anchorNode?.parentElement
    if (!element) return 0

    const computedStyle = window.getComputedStyle(element)
    return computedStyle.fontWeight === 'bold' ||
      Number.parseInt(computedStyle.fontWeight, 10) >= 700
      ? 1
      : 0
  },
  result: (rte) => {
    const selection = rte.selection()
    if (!selection) return

    const range = selection.getRangeAt(0)
    const parentElement = range.commonAncestorContainer.parentElement
    const computedStyle = window.getComputedStyle(parentElement as Element)

    const isBold =
      computedStyle.fontWeight === 'bold' || Number.parseInt(computedStyle.fontWeight, 10) >= 700

    let span = isCustomSpan(parentElement) ? parentElement : null

    // Se não é um span customizado, cria um novo
    if (!span) {
      span = createCustomSpan()

      const selectedContent = range.extractContents()
      span.appendChild(selectedContent)

      range.insertNode(span)
    }

    if (!span) return

    // Toggle bold
    span.style.fontWeight = isBold ? 'normal' : 'bold'

    // Preserva outras formatações
    const stylesToPreserve: PreservableStyle[] = [
      'color',
      'backgroundColor',
      'fontStyle',
      'textDecoration',
      'fontSize',
      'fontFamily',
      'lineHeight',
    ]

    inheritStyles(span, stylesToPreserve)

    const newRange = document.createRange()
    newRange.selectNodeContents(span)
    selection.removeAllRanges()
    selection.addRange(newRange)
  },
}

export const italic: CustomRteAction = {
  name: 'italic',
  order: 2,
  attributes: { title: 'Itálico' },
  icon: `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
    <path d="M13.5 6L10.5 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14 18H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 6H17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  `,
  state(rte) {
    const selection = rte.selection()
    const element = selection?.anchorNode?.parentElement
    if (!element) return 0

    const computedStyle = window.getComputedStyle(element)
    return computedStyle.fontStyle === 'italic' ? 1 : 0
  },
  result: (rte) => {
    const selection = rte.selection()
    if (!selection) return

    const range = selection.getRangeAt(0)
    const parentElement = range.commonAncestorContainer.parentElement
    const computedStyle = window.getComputedStyle(parentElement as Element)

    const isItalic = computedStyle.fontStyle === 'italic'

    let span = isCustomSpan(parentElement) ? parentElement : null

    // Se não é um span customizado, cria um novo
    if (!span) {
      span = createCustomSpan()
      const selectedContent = range.extractContents()
      span.appendChild(selectedContent)
      range.insertNode(span)
    }

    if (!span) return

    // Toggle italic
    span.style.fontStyle = isItalic ? 'normal' : 'italic'

    // Preserva outras formatações
    const stylesToPreserve: PreservableStyle[] = [
      'color',
      'backgroundColor',
      'fontWeight',
      'textDecoration',
      'fontSize',
      'fontFamily',
      'lineHeight',
    ]

    inheritStyles(span, stylesToPreserve)

    const newRange = document.createRange()
    newRange.selectNodeContents(span)
    selection.removeAllRanges()
    selection.addRange(newRange)
  },
}

// Versão padronizada do underline
export const underline: CustomRteAction = {
  name: 'underline',
  order: 3,
  attributes: { title: 'Sublinhado' },
  icon: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
  <path d="M16 6V12C16 14.2091 14.2091 16 12 16V16C9.79086 16 8 14.2091 8 12V6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M7 19H17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  state(rte) {
    const selection = rte.selection()
    const element = selection?.anchorNode?.parentElement
    if (!element) return 0

    const computedStyle = window.getComputedStyle(element)
    return computedStyle.textDecoration.includes('underline') ? 1 : 0
  },
  result: (rte) => {
    const selection = rte.selection()
    if (!selection) return

    const range = selection.getRangeAt(0)
    const parentElement = range.commonAncestorContainer.parentElement
    const computedStyle = window.getComputedStyle(parentElement as Element)

    const hasUnderline = computedStyle.textDecoration.includes('underline')
    let span = isCustomSpan(parentElement) ? parentElement : null

    // Se não é um span customizado, cria um novo
    if (!span) {
      span = createCustomSpan()
      const selectedContent = range.extractContents()
      span.appendChild(selectedContent)
      range.insertNode(span)
    }

    if (!span) return

    // Toggle underline
    const currentDecorations = computedStyle.textDecoration
      .split(' ')
      .filter((d) => d !== 'underline' && d !== 'none')

    if (hasUnderline) {
      span.style.textDecoration =
        currentDecorations.length > 0 ? currentDecorations.join(' ') : 'none'
    } else {
      span.style.textDecoration =
        currentDecorations.length > 0 ? `${currentDecorations.join(' ')} underline` : 'underline'
    }

    // Preserva outras formatações (mesmo padrão do bold)
    const stylesToPreserve: PreservableStyle[] = [
      'color',
      'backgroundColor',
      'fontWeight',
      'fontStyle',
      'fontSize',
      'fontFamily',
      'lineHeight',
    ]

    inheritStyles(span, stylesToPreserve)

    const newRange = document.createRange()
    newRange.selectNodeContents(span)
    selection.removeAllRanges()
    selection.addRange(newRange)
  },
}

export const justifyLeft: CustomRteAction = {
  name: 'justifyleft',
  order: 5,
  attributes: { title: 'Alinhar à esquerda' },
  result: (rte) => {
    try {
      const component = rte.em?.getSelected()
      component?.removeStyle('text-align')
      component?.addStyle({ 'text-align': 'left' })
    } catch (_e) {
      /* empty */
    }
  },
  icon: `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
    <path d="M20.0037 3.99679H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17.0025 7.99826H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17.0025 12.0002H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20.0037 16.0017H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12.0004 20.0036H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  `,
}

export const justifyCenter: CustomRteAction = {
  name: 'justifycenter',
  order: 6,
  attributes: { title: 'Alinhar ao centro' },
  result: (rte) => {
    try {
      const component = rte.em?.getSelected()
      component?.removeStyle('text-align')
      component?.addStyle({ 'text-align': 'center' })
    } catch (_e) {
      /* empty */
    }
  },
  icon: `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
    <path d="M20.0037 3.99679H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20.0037 7.99826H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20.0037 12.0002H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20.0037 16.0017H3.99707" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16.0014 20.0036H7.99805" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  `,
}

export const justifyRight: CustomRteAction = {
  name: 'justifyright',
  order: 7,
  attributes: { title: 'Alinhar à direita' },
  result: (rte) => {
    try {
      const component = rte.em?.getSelected()
      component?.removeStyle('text-align')
      component?.addStyle({ 'text-align': 'right' })
    } catch (_e) {
      /* empty */
    }
  },
  icon: `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
    <path d="M3.99707 3.99679H20.0037" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.99805 7.99826H20.0035" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.99805 12.0002H20.0035" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M3.99707 16.0017H20.0037" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 20.0036H20.0033" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  `,
}

export const link: CustomRteAction = {
  name: 'link',
  order: 8,
  attributes: { title: 'Link' },
}

export const foreColor: CustomRteAction = {
  name: 'forecolor',
  order: 9,
  icon: `
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M5 18h14v3H5zm7.5-14h-1c-.401 0-.764.24-.921.609L5.745 16h2.173l1.273-3h5.604l1.268 3h2.171L13.421 4.61A1 1 0 0012.5 4zm-2.46 7l1.959-4.616L13.95 11h-3.91z" />
  </svg>
  `,
  attributes: { title: 'Cor da fonte', type: 'color' },
  state(rte) {
    const action = rte.actions.find(({ name }) => name === 'forecolor')
    const fontElement = rte.selection()?.anchorNode?.parentElement
    const foreColor = getForeColor(fontElement)
    const attributes = action?.attributes
    fontElement?.style.setProperty('color', foreColor?.hex || '')

    if (!action || !fontElement || !foreColor?.hex || !attributes) return 0

    attributes.value = foreColor.hex

    return 1
  },
  result: (rte, action) => {
    const value = action.attributes?.value
    const selection = rte.selection()

    if (!selection) return

    // Salva formatação atual
    const range = selection.getRangeAt(0)

    if (!value) {
      // Remove apenas cor
      document.execCommand('foreColor', false, 'inherit')
      return
    }

    // Aplica cor mantendo outras propriedades
    const span = document.createElement('span')
    span.style.color = value

    // Preserva outras formatações importantes
    const stylesToPreserve: PreservableStyle[] = [
      'fontWeight',
      'fontStyle',
      'textDecoration',
      'fontSize',
      'fontFamily',
      'lineHeight',
    ]

    inheritStyles(span, stylesToPreserve)

    range.surroundContents(span)
  },
}

export const hilite: CustomRteAction = {
  name: 'hilite',
  order: 10,
  icon: `
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 13.998c-.092.065-2 2.083-2 3.5 0 1.494.949 2.448 2 2.5.906.044 2-.891 2-2.5 0-1.5-1.908-3.435-2-3.5zm-16.586-1c0 .534.208 1.036.586 1.414l5.586 5.586c.378.378.88.586 1.414.586s1.036-.208 1.414-.586l7-7-.707-.707L11 4.584 8.707 2.291 7.293 3.705l2.293 2.293L4 11.584c-.378.378-.586.88-.586 1.414zM11 7.412l5.586 5.586L11 18.584h.001l-.001 1v-1l-5.586-5.586L11 7.412z" />
  </svg>
  `,
  attributes: { title: 'Cor de fundo', type: 'color' },
  state(rte) {
    const action = rte.actions.find(({ name }) => name === 'hilite')
    const fontElement = rte.selection()?.anchorNode?.parentElement
    const backgroundColor = getHiliteColor(fontElement)
    const attributes = action?.attributes

    if (!action || !fontElement || !backgroundColor?.hex || !attributes) return 0

    const isTransparent = colorIsTransparent(backgroundColor.rgb)

    attributes.value = isTransparent ? 'transparent' : backgroundColor.hex

    return isTransparent ? 0 : 1
  },
  result: (rte, action) => {
    const value = action.attributes?.value
    const selection = rte.selection()

    if (!selection) return

    // Salva formatação atual
    const range = selection.getRangeAt(0)

    if (!value || value === 'transparent') {
      // Remove apenas cor de fundo
      document.execCommand('hiliteColor', false, 'inherit')
      return
    }

    // Aplica cor de fundo mantendo outras propriedades
    const span = document.createElement('span')
    span.style.backgroundColor = value

    // Preserva outras formatações importantes
    const stylesToPreserve: PreservableStyle[] = [
      'color',
      'fontWeight',
      'fontStyle',
      'textDecoration',
      'fontSize',
      'fontFamily',
      'lineHeight',
    ]

    inheritStyles(span, stylesToPreserve)

    range.surroundContents(span)
  },
}
