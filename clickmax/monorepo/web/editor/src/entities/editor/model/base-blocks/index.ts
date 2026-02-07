import type { Plugin } from 'grapesjs'
import type { BlockDefinition, BlockManager } from '../contracts'
import * as basicBlocks from './basic'
import * as checkoutBlock from './checkouts'
import * as mediaBlocks from './media'
import * as miscellaneousBlocks from './miscellaneous'
import * as structuralBlocks from './structural'
import * as textBlocks from './text'

function addStructuralBlocks(blockManager: BlockManager) {
  const category = 'Estrutura'
  const blocks: Array<BlockDefinition> = [
    structuralBlocks.section,
    structuralBlocks.divisor,
    structuralBlocks.column,
  ]

  blocks.forEach((block) => blockManager.add(block.id, { ...block.properties, category }))
}

function addBasicBlocks(blockManager: BlockManager) {
  const category = 'Básico'
  const blocks: Array<BlockDefinition> = [
    basicBlocks.button,
    basicBlocks.link,
    basicBlocks.form,
    /* basicBlocks.formCaptura, */
    basicBlocks.popup,
  ]

  blocks.forEach((block) => blockManager.add(block.id, { ...block.properties, category }))
}

function addTextBlocks(blockManager: BlockManager) {
  const category = 'Texto'
  const blocks: Array<BlockDefinition> = [
    textBlocks.list,
    textBlocks.title,
    textBlocks.subtitle,
    textBlocks.text,
  ]

  blocks.forEach((block) => blockManager.add(block.id, { ...block.properties, category }))
}

function addMediaBlocks(blockManager: BlockManager) {
  const category = 'Mídia'

  const blocks: Array<BlockDefinition> = [
    mediaBlocks.video,
    mediaBlocks.image,
    mediaBlocks.videoPopup,
    mediaBlocks.icon,
  ]

  blocks.forEach((block) => blockManager.add(block.id, { ...block.properties, category }))
}

function addMiscellaneousBlocks(blockManager: BlockManager) {
  const category = 'Diversos'
  const blocks: Array<BlockDefinition> = [
    miscellaneousBlocks.faq,
    miscellaneousBlocks.whatsappButton,
    miscellaneousBlocks.stopwatch,
    miscellaneousBlocks.progressBar,
  ]

  blocks.forEach((block) => blockManager.add(block.id, { ...block.properties, category }))
}

function addCheckoutsBlocks(blockManager: BlockManager) {
  const category = 'Checkout'
  const blocks: Array<BlockDefinition> = [
    checkoutBlock.checkout,
    checkoutBlock.checkmark,
    checkoutBlock.checkmarkButton,
    checkoutBlock.summary,
  ]

  blocks.forEach((block) => blockManager.add(block.id, { ...block.properties, category }))
}

export const baseBlocks: Plugin = (editor) => {
  const blocks = editor.Blocks

  addStructuralBlocks(blocks)
  addBasicBlocks(blocks)
  addTextBlocks(blocks)
  addMediaBlocks(blocks)
  addMiscellaneousBlocks(blocks)
  addCheckoutsBlocks(blocks)
  // blocks.add('modal', {
  // 	label: 'Modal',
  // 	content: html`
  // 		<div class="cm-modal">
  // 			<div class="cm-modal-wrapper">
  // 				<div class="cm-modal-content">
  // 					<div class="cm-modal-content__header">
  // 						<h3 class="cm-modal-content__title">Modal header</h3>
  // 						<button type="button" class="cm-modal-content__close-button">
  // 							&times;
  // 						</button>
  // 					</div>
  // 					<p>Some text in the Modal..</p>
  // 				</div>
  // 			</div>
  // 		</div>
  // 	`,
  // 	attributes: {
  // 		hidden: true,
  // 	},
  // })

  // blocks.add('select', {
  // 	label: 'Seletor',
  // 	content: html`
  // 		<select class="cm-select">
  // 			<option class="cm-select-option" value="1">Opção 1</option>
  // 			<option class="cm-select-option" value="2">Opção 2</option>
  // 		</select>
  // 	`,
  // 	media: html`<svg
  // 		width="89"
  // 		height="44"
  // 		viewBox="0 0 89 44"
  // 		fill="none"
  // 		xmlns="http://www.w3.org/2000/svg"
  // 	>
  // 		<rect
  // 			x="0.96582"
  // 			y="0.556641"
  // 			width="87.0683"
  // 			height="43.0683"
  // 			rx="5.51138"
  // 			fill="#F0F2F8"
  // 		/>
  // 		<rect
  // 			x="32.0991"
  // 			y="9.68945"
  // 			width="24.8012"
  // 			height="13.7785"
  // 			rx="2.75569"
  // 			stroke="#717984"
  // 			stroke-width="2.06677"
  // 			stroke-linecap="round"
  // 			stroke-linejoin="round"
  // 		/>
  // 		<path
  // 			d="M32.7881 28.9799H56.2115"
  // 			stroke="#717984"
  // 			stroke-width="2.06677"
  // 			stroke-linecap="round"
  // 			stroke-linejoin="round"
  // 		/>
  // 		<path
  // 			d="M32.7881 34.4917H56.2115"
  // 			stroke="#717984"
  // 			stroke-width="2.06677"
  // 			stroke-linecap="round"
  // 			stroke-linejoin="round"
  // 		/>
  // 		<path
  // 			d="M50.7004 15.5469L48.6337 17.6136L46.5669 15.5469"
  // 			stroke="#717984"
  // 			stroke-width="2.06677"
  // 			stroke-linecap="round"
  // 			stroke-linejoin="round"
  // 		/>
  // 	</svg> `,
  // })

  /* blocks.add('input2', {
		label: 'Input',
		content: html`<input class="cm-input" />`,
		media: html`
			<svg
				width="89"
				height="45"
				viewBox="0 0 89 45"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<rect
					x="0.0458984"
					y="0.046875"
					width="88.1821"
					height="44.0911"
					rx="5.51138"
					fill="#F0F2F8"
				/>
			</svg>
		`,
	}) */
}
