import type { Component, CssRule, CssRules, Editor, Frame, Frames } from 'grapesjs'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Devices } from './traits-helpers'
import { Visibility } from './visibility'

export function getElementHeight(element: HTMLElement | null) {
  return element?.offsetHeight || 0
}

export const getEditorTopbarHeight = () => getElementHeight(document.getElementById('cm-topbar'))

export const getRightEditorTabListHeight = () =>
  getElementHeight(document.getElementById('cm-right-sidebar-tablist'))

export const getRightCheckoutEditorTabListHeight = () =>
  getElementHeight(document.getElementById('cm-right-checkout-sidebar-tablist'))

export const getLeftEditorTabListHeight = () =>
  getElementHeight(document.getElementById('cm-left-sidebar-tablist'))

export const SEARCH_CONTAINER_MARGIN = 20

export const getComponentName = (component: Component | undefined) =>
  (
    (component?.getName() as string) ||
    component?.attributes.name ||
    component?.attributes.type ||
    component?.attributes.tagName ||
    ''
  ).replace(/(^\w{1})|(\s+\w{1})/g, (letter) => letter.toUpperCase())

export class CodeManager {
  private static clearSelector(selector: string) {
    return selector
      .split(' ')
      .map((item) => item.split(':')[0])
      .join(' ')
  }

  static matchedRules(component: Component, rules: CssRules | CssRule[]) {
    const el = component.getEl()
    let result: CssRule[] = []

    rules.forEach((rule) => {
      try {
        if (
          rule
            .selectorsToString()
            .split(',')
            .some((selector) => el?.matches(CodeManager.clearSelector(selector)))
        ) {
          result.push(rule)
        }
      } catch (_err) {
        //
      }
    })

    component.components().forEach((currentComponent: Component) => {
      result = result.concat(CodeManager.matchedRules(currentComponent, rules))
    })

    // Remove duplicates
    result = result.filter((rule, i) => result.indexOf(rule) === i)

    return result
  }

  static cssFromMatchedRules(component: Component, rules: CssRules | CssRule[]) {
    return CodeManager.matchedRules(component, rules)
      .map((rule) => rule.toCSS())
      .join('')
  }

  static clearStyleGuide(rules: CssRules) {
    return Array.from(rules)
      .filter((rule) => {
        if (rule.attributes.selectorsAdd?.includes('data-style-guide')) {
          return false
        }

        const style = rule.attributes.style

        if (Object.keys(style || {}).find((key) => key.includes('style-guide'))) {
          return false
        }

        return true
      })
      .map((rule) => rule.toCSS())
      .join('')
  }
}

export function isValidElementNode(element: HTMLElement) {
  return element.nodeType === Node.ELEMENT_NODE
}

export function useGetHeightOffset(baseHeight: number) {
  const elementRef = useRef<HTMLElement | null>(null)

  const [height, setHeight] = useState(baseHeight)

  const getRef = useCallback((ref: HTMLElement | null) => {
    elementRef.current = ref
  }, [])

  useEffect(() => {
    if (elementRef.current) {
      setHeight(baseHeight + elementRef.current.offsetHeight)
    }
  }, [baseHeight])

  return { getRef, height }
}

export const getHtml = (editor: Editor) =>
  editor.getHtml({
    attributes(component, attr) {
      return { ...attr, id: component.getId() }
    },
  })

export function limitComponentHeightIfExceeded(component: Component) {
  if (component.attributes.type === 'wrapper') return

  const outWrapper = window.document.querySelector('.gjs-frame-wrapper')
  const elementView = component.view?.el

  if (!outWrapper || !elementView) return

  const style = elementView.style
  const minHeight = `${window.innerHeight}px`

  elementView.style.removeProperty('min-height')

  if (elementView.offsetHeight >= outWrapper.scrollHeight) {
    style.minHeight = minHeight

    return
  }
}

export function watchIframeDocumensState(
  iframe: HTMLIFrameElement,
  onComplete: (doc: Document) => void,
) {
  const f = setInterval(() => {
    const doc = iframe.contentDocument
    if (doc && doc.readyState === 'complete') {
      onComplete(doc)
      clearInterval(f)
    }
  }, 100)
}

export function watchFrameLoad(
  editor: Editor,
  onLoaded: (frame: Frame, iframe: HTMLIFrameElement) => void,
) {
  editor.Canvas.getModel().on('change:frames', (_, frames: Frames) => {
    frames.forEach((frame: Frame) =>
      frame.once('loaded', () => {
        const iframe = frame.view?.getEl()

        if (!iframe) return

        onLoaded(frame, iframe)
      }),
    )
  })
}

export function handleFrameSize(isDesktop: boolean) {
  const iframe = document.querySelector<HTMLIFrameElement>('iframe.gjs-frame')!

  if (isDesktop) {
    iframe.style.minWidth = '500px'
    return
  }

  iframe.style.removeProperty('min-width')
}

export function addVisibilitySpot(editor: Editor, component: Component) {
  const classes = component.getClasses() as Array<string>
  const canvas = editor.Canvas

  const hasDesktopClass = classes.includes(Visibility['visible-only-desktop'])
  const hasMobileClass = classes.includes(Visibility['visible-only-mobile-portrait'])

  const canvasPayload = {
    type: 'visibility',
    component,
  }
  const alreadyExists = canvas.getSpots(canvasPayload).length > 0

  if (!(hasDesktopClass || hasMobileClass) || alreadyExists) return

  editor.Canvas.addSpot(canvasPayload)
}

export function selectVisibility({
  component,
  visibility,
  resize = true,
}: {
  component: Component
  visibility: Visibility
  resize?: boolean
}) {
  const editorModel = component.em
  component.addClass(visibility)
  editorModel.Commands.run('change:visibility', { component })

  if (resize) {
    const isMobile = visibility === Visibility['visible-only-mobile-portrait']

    handleFrameSize(!isMobile)
    editorModel.Devices.select(isMobile ? Devices.mobile : Devices.desktop)
  }
}

export function getAllValidComponents(editor: Editor): Array<{ label: string; value: string }> {
  const invalidTags = ['path', 'br', 'b', 'u', 'i', 'strike', 'circle', 'svg']
  const allComponents: Array<{ label: string; value: string }> = []

  const wrapper = editor.Components.getWrapper()
  if (!wrapper) return []
  const components = wrapper.find('*')

  components.forEach((component) => {
    if (
      component.is('comment') ||
      component.is('textnode') ||
      invalidTags.includes(component.get('tagName')!) ||
      isInsidePopup(component)
    ) {
      return
    }
    const componentLabel = component.getName() as string
    const textContent = component.getEl()?.textContent?.trim() ?? ''
    const componentValue = component.getId()

    allComponents.push({
      label: `${componentLabel} ${textContent}`,
      value: componentValue,
    })
  })

  return allComponents
}

function isInsidePopup(component: Component): boolean {
  // Verifica se algum ancestral do componente tem a classe 'cm-popup'
  let ancestor = component
  while (ancestor) {
    if (ancestor.getClasses().some((cls: string | string[]) => cls.includes('cm-popup'))) {
      return true
    }
    ancestor = ancestor.parent() as Component
  }
  return false
}
