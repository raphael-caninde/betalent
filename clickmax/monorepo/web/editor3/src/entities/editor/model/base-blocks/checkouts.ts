import { html } from '@/shared/lib/tagged-template-literals'
import type { BlockDefinition } from '../contracts'

export const checkout: BlockDefinition = {
  id: 'Checkout',
  properties: {
    label: 'Checkout',
    content: `
			<div class="cm-checkout">
				<iframe
					class="cm-checkout-info"
					src="https://payments.clickmax.localhost/customs"
					frameborder="0"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					allowfullscreen
				></iframe>
			</div>
		`,
    media: `<svg
			width="89"
			height="45"
			viewBox="0 0 89 45"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<rect
				x="0.145996"
				width="88.18"
				height="44.09"
				rx="5.51138"
				fill="#F0F2F8"
			/>
			<rect
				x="33.5688"
				y="11.375"
				width="21.3333"
				height="21.3333"
				rx="6.88923"
				stroke="#717984"
				stroke-width="2.06677"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M41.0151 19.3802C41.0152 18.8998 41.2735 18.4566 41.6915 18.2199C42.1095 17.9833 42.6225 17.9897 43.0344 18.2369L47.4755 20.9015C47.877 21.1425 48.1228 21.5765 48.1228 22.0448C48.1228 22.5131 47.877 22.9471 47.4755 23.1881L43.0344 25.8528C42.6225 26.0999 42.1095 26.1064 41.6915 25.8697C41.2735 25.6331 41.0152 25.1899 41.0151 24.7095V19.3802Z"
				stroke="#717984"
				stroke-width="2.06677"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg> `,
  },
}

export const checkmark: BlockDefinition = {
  id: 'Checkmark',
  properties: {
    label: 'Orderbump independente (checkmark)',
    content: html`
			<div class="cm-checkmark-container">
				<input
					data-orderbump-id=""
					type="checkbox"
					class="cm-checkmark-checkbox"
				/>
				<p class="cm-checkmark-checkbox-text">Texto de exemplo aqui</p>
			</div>
		`,
    media: `<svg
			width="89"
			height="44"
			viewBox="0 0 89 44"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<rect
				x="0.964844"
				y="0.533203"
				width="87.07"
				height="43.07"
				rx="5.51138"
				fill="#F0F2F8"
			/>
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M47.1667 34.0677H35.1667C33.6933 34.0677 32.5 32.8744 32.5 31.401V19.401C32.5 17.9277 33.6933 16.7344 35.1667 16.7344H47.1667C48.64 16.7344 49.8333 17.9277 49.8333 19.401V31.401C49.8333 32.8744 48.64 34.0677 47.1667 34.0677Z"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M38 25.9479L40.112 28.0599L44.7213 23.4492"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M37.833 16.735V12.735C37.833 11.2617 39.0263 10.0684 40.4997 10.0684H53.833C55.3063 10.0684 56.4997 11.2617 56.4997 12.735V26.0684C56.4997 27.5417 55.3063 28.735 53.833 28.735H49.833"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg> `,
  },
}

export const checkmarkButton: BlockDefinition = {
  id: 'Checkmark-button',
  properties: {
    label: 'Orderbump independente     (botão)',
    content: html`
			<button
				class="cm-checkmark-button"
				data-selected="false"
				data-text-selected="Remover produto"
				data-text-unselected="Adicionar produto"
				data-orderbump-id="c158ad8a-0a2e-4070-ae3b-0692fa3505fc"
			>
				Adicionar produto
			</button>
		`,
    media: `<svg
			width="89"
			height="44"
			viewBox="0 0 89 44"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<rect
				x="0.964844"
				y="0.533203"
				width="87.07"
				height="43.07"
				rx="5.51138"
				fill="#F0F2F8"
			/>
			<path
				d="M38.5723 20.7344H33.8337C32.3603 20.7344 31.167 19.541 31.167 18.0677V11.401C31.167 9.92771 32.3603 8.73438 33.8337 8.73438H55.167C56.6403 8.73438 57.8337 9.92771 57.8337 11.401V18.0677C57.8337 19.541 56.6403 20.7344 55.167 20.7344H42.5723"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M42.5719 23.4004V17.4004C42.5719 16.2964 41.6759 15.4004 40.5719 15.4004V15.4004C39.4679 15.4004 38.5719 16.2964 38.5719 17.4004V20.7337V27.4004L37.3706 26.1991C36.5613 25.3897 35.2493 25.3897 34.4399 26.1991V26.1991C33.7413 26.8977 33.6333 27.9924 34.1813 28.8137L37.7799 34.2124C38.2746 34.9551 39.1079 35.4004 39.9999 35.4004H47.0506C48.3959 35.4004 49.5293 34.3991 49.6973 33.0644L50.4199 27.2817C50.5973 25.8591 49.6186 24.5497 48.2039 24.3191L42.5719 23.4004Z"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M53.1673 13.4004L49.834 16.7337L47.834 14.7337"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg> `,
  },
}

export const summary: BlockDefinition = {
  id: 'summary',
  properties: {
    label: 'Summary',
    content: html`
			<div class="cm-summary">
				<iframe
					class="cm-summary-info"
					src="https://payments.clickmax.localhost/customs/summary"
					frameborder="0"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					allowfullscreen
				></iframe>
			</div>
		`,
    media: `<svg
			width="89"
			height="44"
			viewBox="0 0 89 44"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<rect
				x="0.964844"
				y="0.533203"
				width="87.07"
				height="43.07"
				rx="5.51138"
				fill="#F0F2F8"
			/>
			<path
				d="M38.5723 20.7344H33.8337C32.3603 20.7344 31.167 19.541 31.167 18.0677V11.401C31.167 9.92771 32.3603 8.73438 33.8337 8.73438H55.167C56.6403 8.73438 57.8337 9.92771 57.8337 11.401V18.0677C57.8337 19.541 56.6403 20.7344 55.167 20.7344H42.5723"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M42.5719 23.4004V17.4004C42.5719 16.2964 41.6759 15.4004 40.5719 15.4004V15.4004C39.4679 15.4004 38.5719 16.2964 38.5719 17.4004V20.7337V27.4004L37.3706 26.1991C36.5613 25.3897 35.2493 25.3897 34.4399 26.1991V26.1991C33.7413 26.8977 33.6333 27.9924 34.1813 28.8137L37.7799 34.2124C38.2746 34.9551 39.1079 35.4004 39.9999 35.4004H47.0506C48.3959 35.4004 49.5293 34.3991 49.6973 33.0644L50.4199 27.2817C50.5973 25.8591 49.6186 24.5497 48.2039 24.3191L42.5719 23.4004Z"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M53.1673 13.4004L49.834 16.7337L47.834 14.7337"
				stroke="#7A8696"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg> `,
  },
}
