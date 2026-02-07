import { html } from '@/shared/lib/tagged-template-literals'

export const RawIcons = {
  alignLeft: html`<svg viewBox="0 0 24 24" fill="none">
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7 14H21V18H7V14Z"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7 6H15V10H7V6Z"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M3 4V20"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>`,
  alignCenter: html`
		<svg viewBox="0 0 24 24" fill="none">
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M19 10L5 10L5 6L19 6L19 10Z"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M16 18L8 18L8 14L16 14L16 18Z"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M12 4V6"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M12 10V14"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M12 18V20"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  alignRight: html`
		<svg viewBox="0 0 24 24" fill="none">
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M17 10L3 10L3 6L17 6L17 10Z"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				fill-rule="evenodd"
				clip-rule="evenodd"
				d="M17 18L9 18L9 14L17 14L17 18Z"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M21 20V4"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  underline: html`
		<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
			<path
				d="M6.25 20H18.25"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M17.25 4V11C17.25 13.761 15.011 16 12.25 16C9.489 16 7.25 13.761 7.25 11V4"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  lineThrough: html`
		<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
			<path
				d="M8.75 18H14.75C16.4069 18 17.75 16.6569 17.75 15V15"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M19.75 12H5.75"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M16.75 6H11.75C10.0931 6 8.75 7.34315 8.75 9V9"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  overline: html`
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="25"
			height="24"
			viewBox="0 0 25 24"
			fill="none"
		>
			<path
				d="M4.24707 20.0031H20.2537"
				stroke="#323232"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M4.24707 3.9963H20.2537"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M16.0021 16.0014L12.2506 7.99805L8.49902 16.0014"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M9.24902 14.4016H15.2515"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  borderSolid: html`<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
		<path
			d="M3.83398 12H21.834"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  borderDashed: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
	>
		<path
			d="M7.5 11.5H3.5"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M14.5 11.5H10.5"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M21.5 11.5H17.5"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  borderDotted: html`
		<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
			<path
				d="M18.6703 12.0002C18.6703 12.2765 18.4464 12.5004 18.1701 12.5004C17.8939 12.5004 17.6699 12.2765 17.6699 12.0002C17.6699 11.724 17.8939 11.5 18.1701 11.5C18.4464 11.5 18.6703 11.724 18.6703 12.0002"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M12.6664 12.0002C12.6664 12.2765 12.4425 12.5004 12.1662 12.5004C11.89 12.5004 11.666 12.2765 11.666 12.0002C11.666 11.724 11.89 11.5 12.1662 11.5C12.4425 11.5 12.6664 11.724 12.6664 12.0002"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M6.66448 12.0002C6.66448 12.2765 6.44053 12.5004 6.16427 12.5004C5.88801 12.5004 5.66406 12.2765 5.66406 12.0002C5.66406 11.724 5.88801 11.5 6.16427 11.5C6.44053 11.5 6.66448 11.724 6.66448 12.0002"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  ratioAuto: html`<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
		<path
			d="M5.875 5L19.875 5C20.9796 5 21.875 6.04467 21.875 7.33333L21.875 16.6667C21.875 17.9553 20.9796 19 19.875 19L5.875 19C4.77043 19 3.875 17.9553 3.875 16.6667L3.875 7.33333C3.875 6.04467 4.77043 5 5.875 5"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  ratio16_9: html`
		<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
			<path
				d="M4.84722 6L20.4028 6C21.6301 6 22.625 6.89543 22.625 8L22.625 16C22.625 17.1046 21.6301 18 20.4028 18L4.84722 18C3.61992 18 2.625 17.1046 2.625 16L2.625 8C2.625 6.89543 3.61992 6 4.84722 6"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  ratio9_16: html`
		<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
			<path
				d="M18.375 5V19C18.375 20.1046 17.4796 21 16.375 21H8.375C7.27043 21 6.375 20.1046 6.375 19V5C6.375 3.89543 7.27043 3 8.375 3H16.375C17.4796 3 18.375 3.89543 18.375 5"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	`,
  ratio1_1: html`<svg width="25" height="24" viewBox="0 0 25 24" fill="none">
		<path
			d="M5.90278 4L18.3472 4C19.3291 4 20.125 5.19391 20.125 6.66667L20.125 17.3333C20.125 18.8061 19.3291 20 18.3472 20L5.90278 20C4.92094 20 4.125 18.8061 4.125 17.3333L4.125 6.66667C4.125 5.19391 4.92094 4 5.90278 4"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  alignFlexStart: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M17.8994 7.99609L7.89941 7.99609L7.89941 5.99609L17.8994 5.99609L17.8994 7.99609Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M17.8994 12.9961L7.89941 12.9961L7.89941 10.9961L17.8994 10.9961L17.8994 12.9961Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M4.89941 20.4961L20.8994 20.4961"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M4.89941 3.49609L20.8994 3.49609"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  alignFlexCenter: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.69824 13.9961L17.6982 13.9961L17.6982 15.9961L7.69824 15.9961L7.69824 13.9961Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.69824 8.99609L17.6982 8.99609L17.6982 10.9961L7.69824 10.9961L7.69824 8.99609Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.6982 3.49219L4.69824 3.49219"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.6982 20.4922L4.69824 20.4922"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  alignFlexEnd: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.49805 15.9922L17.498 15.9922L17.498 17.9922L7.49805 17.9922L7.49805 15.9922Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.49805 10.9922L17.498 10.9922L17.498 12.9922L7.49805 12.9922L7.49805 10.9922Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.498 3.49219L4.49805 3.49219"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.498 20.4922L4.49805 20.4922"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  alignStretch: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.29883 15L17.2988 15L17.2988 17L7.29883 17L7.29883 15Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.29883 7L17.2988 7L17.2988 9L7.29883 9L7.29883 7Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.2988 3.49219L4.29883 3.49219"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.2988 20.4922L4.29883 20.4922"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  alignBaseline: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.29883 15L17.2988 15L17.2988 17L7.29883 17L7.29883 15Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.29883 7L17.2988 7L17.2988 9L7.29883 9L7.29883 7Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.2988 3.49219L4.29883 3.49219"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.2988 20.4922L4.29883 20.4922"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  justifyFlexStart: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.90039 8H13.9004V10H7.90039V8Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M7.90039 14H13.9004V16H7.90039V14Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M4.40039 4V20"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M21.4004 4V20"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  justifyFlexCenter: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M15.7002 10L9.7002 10L9.7002 8L15.7002 8L15.7002 10Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M15.7002 16L9.7002 16L9.7002 14L15.7002 14L15.7002 16Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M21.2002 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M4.2002 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  justifyFlexEnd: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M17.5 10L11.5 10L11.5 8L17.5 8L17.5 10Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M17.5 16L11.5 16L11.5 14L17.5 14L17.5 16Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M21 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M4 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  justifyFlexSpaceBetween: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M18.3008 10L6.30078 10L6.30078 8L18.3008 8L18.3008 10Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M18.3008 16L6.30078 16L6.30078 14L18.3008 14L18.3008 16Z"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.8008 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M3.80078 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
  justifyFlexSpaceEvenly: html`<svg
		width="25"
		height="24"
		viewBox="0 0 25 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<rect
			x="6.10059"
			y="14"
			width="12"
			height="2"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<rect
			x="9.10059"
			y="8"
			width="6"
			height="2"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M12.1006 20V16"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M12.1008 14.0056V10.0039"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M12.1006 8V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M3.60059 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M20.6006 20V4"
			stroke="#717984"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg> `,
}
