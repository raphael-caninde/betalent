/// <reference types="react-scripts" />
declare global {
	interface Window {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		dataLayer: any[] // Define o tipo da propriedade dataLayer
	}
}

export {}
