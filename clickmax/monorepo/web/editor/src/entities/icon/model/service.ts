import { disableCache, getIcon, iconExists, listIcons, loadIcons } from 'iconify-icon'
import type { CollectionParams, IconRepository } from '../api/repository'
import { ICON_COLLECTION_NAME } from './state'
import type { Icon } from './types'

export interface IconService {
  getByCollectionName(collectionParams: CollectionParams): Promise<Array<Icon>>
}

interface IconifyServiceArgs {
  repository: IconRepository
}

export class IconifyServiceImpl implements IconService {
  private repository: IconRepository

  constructor(args: IconifyServiceArgs) {
    this.repository = args.repository
    disableCache('all')
  }

  private getSvgIcon(iconName: string): string | null {
    if (!iconExists(iconName)) {
      return null
    }

    const { body: iconBody, width: iconWidth, height: iconHeight } = getIcon(iconName)

    const rawSvgIcon = `
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 ${iconWidth} ${iconHeight}"
				width="100%"
				height="100%"
			>
				${iconBody}
			</svg>
		`
    const svgIcon = rawSvgIcon.replace(/^\s+/gm, '').replace(/[\r\n]+/g, ' ')

    return svgIcon
  }

  private parseIcons(icons: Array<string>) {
    return icons
      .map((icon) => ({
        name: icon.replace(`${ICON_COLLECTION_NAME}:`, 'fa-'),
        content: this.getSvgIcon(icon),
      }))
      .filter(({ content }) => !!content) as Array<Icon>
  }

  async getByCollectionName(collectionParams: CollectionParams): Promise<Array<Icon>> {
    const loadedIcons = listIcons()

    if (loadedIcons.length > 0) {
      return this.parseIcons(loadedIcons)
    }

    const { data: iconCollection } = await this.repository.getByCollectionName(collectionParams)

    const { prefix, categories, uncategorized } = iconCollection

    const icons: Array<string> = []

    uncategorized?.forEach((icon) => icons.push(`${prefix}:${icon}`))

    Object.values(categories || {})
      .flat()
      .forEach((icon) => icons.push(`${prefix}:${icon}`))

    await new Promise((resolve) =>
      loadIcons(icons, (_, missing, pending) => {
        if (!missing.length && !pending.length) resolve(true)
      }),
    )

    return this.parseIcons(icons)
  }
}
