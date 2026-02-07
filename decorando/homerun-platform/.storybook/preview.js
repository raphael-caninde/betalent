import { globalStyles } from '../src/styles/globalStyles'

import { addParameters } from '@storybook/react'
import { dark, light } from '../src/styles/theme'

export const parameters = {
	actions: { argTypesRegex: '^on[A-Z].*' },
	controls: {
		matchers: {
			color: /(background|color)$/i,
			date: /Date$/,
		},
	},
}

const viewports = {
	extraSmall: {
		name: 'Portrait phone (xs)',
		styles: {
			width: '360px',
			height: '640px',
		},
	},
	small: {
		name: 'Landscape phone (sm)',
		styles: {
			width: '640px',
			height: '360px',
		},
	},
	medium: {
		name: 'Tablet (md)',
		styles: {
			width: '768px',
			height: '1024px',
		},
	},
	large: {
		name: 'Desktop (lg)',
		styles: {
			width: '992px',
			height: '720px',
		},
	},
	extraLarge: {
		name: 'Large Desktop (xl)',
		styles: {
			width: '1280px',
			height: '720px',
		},
	},
	extraExtraLarge: {
		name: 'Extra Large Desktop (2xl)',
		styles: {
			width: '1920px',
			height: '1080px',
		},
	},
}

addParameters({
	viewport: {
		viewports,
	},
})

export const globalTypes = {
	theme: {
		name: 'Theme',
		description: 'Global theme for components',
		defaultValue: 'light',
		toolbar: {
			// The icon for the toolbar item
			icon: 'circlehollow',
			// Array of options
			items: [
				{ value: 'light', icon: 'circlehollow', title: 'light' },
				{ value: 'dark', icon: 'circle', title: 'dark' },
			],
			// Property that specifies if the name of the item will be displayed
			showName: true,
		},
	},
}

const withTheme = (StoryFn, context) => {
	globalStyles()

	const theme = context.globals.theme

	const storyTheme = theme === 'dark' ? dark : light

	return (
		<div className={storyTheme}>
			<StoryFn />
		</div>
	)
}

export const decorators = [withTheme]
