import type { BlockDefinition } from '../contracts'

export const video: BlockDefinition = {
  id: 'video',
  properties: {
    label: 'Vídeo',
    content: `
			<div class="cm-video">
				<iframe
					class="cm-video-player"
					width="560"
					height="315"
					src="https://www.youtube.com/embed/ZY_Dh-c7MIU?&enablejsapi=1"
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

export const image: BlockDefinition = {
  id: 'image',
  properties: {
    label: 'Imagem',
    media: `
			<svg
				width="89"
				height="45"
				viewBox="0 0 89 45"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<rect
					x="0.0458984"
					y="0.0449219"
					width="88.1821"
					height="44.0911"
					rx="5.51138"
					fill="#F0F2F8"
				/>
				<path
					d="M56.9417 28.6422L51.2632 22.9637C50.746 22.4465 49.9087 22.4465 49.3928 22.9637L43.7144 28.6422"
					stroke="#7A8696"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					fill-rule="evenodd"
					clip-rule="evenodd"
					d="M52.9734 35.2558H37.1006C34.9089 35.2558 33.1324 33.4794 33.1324 31.2876V15.4149C33.1324 13.2231 34.9089 11.4467 37.1006 11.4467H52.9734C55.1652 11.4467 56.9416 13.2231 56.9416 15.4149V31.2876C56.9416 33.4794 55.1652 35.2558 52.9734 35.2558Z"
					stroke="#7A8696"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M50.3279 35.2558L42.0039 26.9319C41.4867 26.4147 40.6494 26.4147 40.1336 26.9319L33.7223 33.3432"
					stroke="#7A8696"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M41.4197 19.0322C41.6134 19.226 41.6134 19.54 41.4197 19.7337C41.226 19.9274 40.9119 19.9274 40.7182 19.7337C40.5245 19.54 40.5245 19.226 40.7182 19.0322C40.9119 18.8385 41.226 18.8385 41.4197 19.0322"
					stroke="#7A8696"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		`,
    content: `
    <img />
  `,
  },
}

export const videoPopup: BlockDefinition = {
  id: 'video-popup',
  properties: {
    label: 'Video Popup',
    media: `
			<svg
				width="89"
				height="44"
				viewBox="0 0 89 44"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<rect
					x="0.964844"
					y="0.804688"
					width="87.07"
					height="43.07"
					rx="5.51138"
					fill="#F0F2F8"
				/>
				<path
					fill-rule="evenodd"
					clip-rule="evenodd"
					d="M41.0884 16.4143L46.2644 19.4757C46.9191 19.8623 46.9191 20.8103 46.2644 21.197L41.0884 24.2583C40.4218 24.653 39.5791 24.1717 39.5791 23.397V17.2757C39.5791 16.501 40.4218 16.0197 41.0884 16.4143V16.4143Z"
					stroke="#717984"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<rect
					x="33.035"
					y="11.3084"
					width="18.93"
					height="17.93"
					rx="5.855"
					stroke="#717984"
					stroke-width="2.07"
				/>
				<path
					d="M51.1974 15.2734V15.2734C53.2975 15.2734 55 16.9759 55 19.0761V24.2208V25.3834C55 29.1887 51.9152 32.2734 48.11 32.2734H42.0263C39.8026 32.2734 38 30.4708 38 28.2471V28.2471"
					stroke="#717984"
					stroke-width="2.07"
				/>
			</svg>
		`,
    content: `
			<div class="cm-video-popup">
				<img class="cm-video-popup-image" src="" alt="" />
				<div class="cm-video-popup-modal">
					<div class="cm-video-popup-overlay"></div>
					<div class="cm-video">
						<iframe
							class="cm-video-player"
							src="https://www.youtube.com/embed/ZY_Dh-c7MIU?&enablejsapi=1"
							frameborder="0"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
							allowfullscreen
						></iframe>
					</div>
				</div>
			</div>
		`,
  },
}

export const icon: BlockDefinition = {
  id: 'icon',
  properties: {
    label: 'Ícone',
    content: `<i class="fa-solid fa-house cm-icon"></i> `,
    media: `
			<svg
				width="89"
				height="45"
				viewBox="0 0 89 45"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<rect
					x="0.326172"
					width="88.18"
					height="44.09"
					rx="5.51138"
					fill="#F0F2F8"
				/>
				<rect
					x="33.749"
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
					d="M43.3116 16.9589C43.5195 16.5391 43.9475 16.2734 44.416 16.2734C44.8846 16.2734 45.3126 16.5391 45.5205 16.9589L46.4169 18.785C46.5973 19.1504 46.947 19.4026 47.3506 19.4586L49.3661 19.7521C49.8295 19.8198 50.2144 20.1447 50.359 20.5901C50.5037 21.0356 50.383 21.5246 50.0477 21.8516L48.5898 23.2735C48.3004 23.5569 48.1683 23.9641 48.2363 24.3633L48.5804 26.3642C48.6591 26.8259 48.4692 27.2923 48.0905 27.5678C47.7117 27.8434 47.2095 27.8804 46.7944 27.6634L44.991 26.715C44.6326 26.5269 44.2048 26.5269 43.8465 26.715L42.0431 27.6634C41.628 27.8804 41.1258 27.8434 40.747 27.5678C40.3682 27.2923 40.1783 26.8259 40.257 26.3642L40.6011 24.3633C40.6691 23.9641 40.537 23.5569 40.2476 23.2735L38.787 21.8516C38.4518 21.5246 38.3311 21.0356 38.4757 20.5901C38.6204 20.1447 39.0052 19.8198 39.4687 19.7521L41.4842 19.4586C41.8878 19.4026 42.2375 19.1504 42.4179 18.785L43.3116 16.9589Z"
					stroke="#717984"
					stroke-width="2.07"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		`,
  },
}
