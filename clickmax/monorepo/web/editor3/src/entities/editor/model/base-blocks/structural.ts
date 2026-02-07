import type { BlockDefinition } from '../contracts'

export const section: BlockDefinition = {
  id: 'section',
  properties: {
    label: 'Seção',
    content: `
					<section class="cm-section">
						<div class="cm-row" column-gap="80" columns="2">
							<div class="cm-column"></div>
							<div class="cm-column"></div>
						</div>
					</section>
				`,
    media: `<svg
					width="89"
					height="44"
					viewBox="0 0 89 44"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<rect
						x="1.96582"
						y="1"
						width="85.0683"
						height="41.0683"
						rx="4.51138"
						fill="#F0F2F8"
					/>
					<rect
						x="1.96582"
						y="1"
						width="85.0683"
						height="41.0683"
						rx="4.51138"
						stroke="#717984"
						stroke-width="2"
					/>
				</svg> `,
  },
}

export const divisor: BlockDefinition = {
  id: 'divisor',
  properties: {
    label: 'Divisor',
    content: `<hr class="cm-divisor" /> `,
    media: `<svg
      width="89"
      height="53"
      viewBox="0 0 89 53"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="0.40918"
        y="0.3125"
        width="24.8012"
        height="13.7785"
        rx="2.75569"
        fill="#E8EBF1"
      />
      <rect
        x="32.21"
        y="0.3125"
        width="56.3809"
        height="13.7785"
        rx="2.75569"
        fill="#E8EBF1"
      />
      <rect
        x="0.40918"
        y="23.0898"
        width="88.1821"
        height="2.75569"
        rx="1.37785"
        fill="#7A8696"
      />
      <rect
        x="0.40918"
        y="34.8477"
        width="41.5911"
        height="2.54693"
        rx="1.27346"
        fill="#E8EBF1"
      />
      <rect
        x="0.40918"
        y="42.4883"
        width="37.5661"
        height="2.54693"
        rx="1.27346"
        fill="#E8EBF1"
      />
      <rect
        x="0.40918"
        y="50.1289"
        width="41.5911"
        height="2.54693"
        rx="1.27346"
        fill="#E8EBF1"
      />
      <rect
        x="47"
        y="34.8477"
        width="41.5911"
        height="2.54693"
        rx="1.27346"
        fill="#E8EBF1"
      />
      <rect
        x="47"
        y="42.4922"
        width="37.5661"
        height="2.54693"
        rx="1.27346"
        fill="#E8EBF1"
      />
      <rect
        x="47"
        y="50.1289"
        width="41.5911"
        height="2.54693"
        rx="1.27346"
        fill="#E8EBF1"
      />
    </svg> `,
  },
}

export const column: BlockDefinition = {
  id: 'column1',
  properties: {
    label: 'Colunas',
    media: `<svg
      width="129"
      height="81"
      viewBox="0 0 129 81"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="0.5"
        y="1.05859"
        width="39.3333"
        height="42"
        rx="5.01138"
        fill="#F0F2F8"
      />
      <rect
        x="0.5"
        y="1.05859"
        width="39.3333"
        height="42"
        rx="5.01138"
        stroke="#717984"
      />
      <rect
        x="44.8335"
        y="1.05859"
        width="39.3333"
        height="42"
        rx="5.01138"
        fill="#F0F2F8"
      />
      <rect
        x="44.8335"
        y="1.05859"
        width="39.3333"
        height="42"
        rx="5.01138"
        stroke="#717984"
      />
      <rect
        x="89.1665"
        y="1.05859"
        width="39.3333"
        height="42"
        rx="5.01138"
        fill="#F0F2F8"
      />
      <rect
        x="89.1665"
        y="1.05859"
        width="39.3333"
        height="42"
        rx="5.01138"
        stroke="#717984"
      />
    </svg> `,
    content: `
      <div class="cm-row" column-gap="115" columns="2">
        <div class="cm-column"></div>
        <div class="cm-column"></div>
      </div>
    `,
  },
}
