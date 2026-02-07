import type { ListBlockTemplates2xx } from '@clickmax/editor-sdk'
import type { Editor } from 'grapesjs'
import { thumbnailCloudflareLoader } from '@/shared/lib/thumbnail-clouflare'

type BlockManager = Editor['BlockManager']

export function addSectionBlocks(blockManager: BlockManager, listBlocks: ListBlockTemplates2xx) {
  listBlocks.data.forEach((block) => {
    const category = {
      id: block.category,
      label: block.category,
    }

    return blockManager.add(block.id, {
      ...{
        label: block.name,
        media: thumbnailCloudflareLoader({
          src: block.thumbnail,
          width: 280,
        }),
        content: `
				${block.html}
				${block.css}
				`,
      },
      category,
      attributes: {
        template: true,
      },
    })
  })
}
