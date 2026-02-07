import type { Attribute } from '@tiptap/core'

export function parseAttributeClassName(prefix: string, className: string): string | null {
  const idx = className.indexOf(prefix)

  if (idx < 0) return null

  const spaceIdx = className.indexOf(' ', idx)
  const prefixEndIdx = idx + prefix.length
  const spaceOrEndIdx = spaceIdx < 0 ? undefined : spaceIdx

  return className.substring(prefixEndIdx, spaceOrEndIdx)
}

export interface BaseRenderAttributes {
  class: string
  style: string
}

export interface AttributeHelper<
  Attrs extends Record<string, unknown> | object,
  Options extends Record<string, unknown> | object,
  AttrType extends Attrs[keyof Attrs] = Attrs[keyof Attrs],
> {
  prefix: string
  defaultValue: AttrType
  parse: (elem: HTMLElement) => AttrType
  render: (attrs: Attrs, options: Options) => Record<string, unknown>
}

export interface AttributeHelperOptions<
  Attrs extends Record<string, unknown> | object,
  Options extends Record<string, unknown> | object,
  AttrType extends Attrs[keyof Attrs] = Attrs[keyof Attrs],
> {
  prefix: string
  defaultValue: AttrType
  render: (
    helper: AttributeHelper<Attrs, Options, AttrType>,
    attrs: Attrs,
    options: Options,
  ) => Record<string, unknown>
  parse: (helper: AttributeHelper<Attrs, Options, AttrType>, elem: HTMLElement) => AttrType
}

export function createAttributeHelper<
  Attrs extends Record<string, unknown> | object,
  Options extends Record<string, unknown> | object,
  AttrType extends Attrs[keyof Attrs] = Attrs[keyof Attrs],
>(
  cfg: AttributeHelperOptions<Attrs, Options, AttrType>,
): AttributeHelper<Attrs, Options, AttrType> {
  const { prefix, render, defaultValue, parse } = cfg

  const helper: AttributeHelper<Attrs, Options, AttrType> = {
    prefix,
    defaultValue,
    render: (attrs, options) => render(helper, attrs, options),
    parse: (elem) => parse(helper, elem),
  }

  return helper
}

export function applyAttributeHelper<
  Attrs extends Record<string, unknown> | object,
  Options extends Record<string, unknown> | object,
>(helper: AttributeHelper<Attrs, Options>, options: Options): Attribute {
  return {
    default: helper.defaultValue,
    renderHTML: (attrs) => helper.render(attrs as Attrs, options),
    parseHTML: (elem) => helper.parse(elem),
  }
}
