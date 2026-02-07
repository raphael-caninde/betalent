import { SSTConfig } from 'sst'
import { NextjsSite } from 'sst/constructs'

export default {
	config(_input) {
		return {
			name: 'so-foto-plataforma',
			region: 'us-east-2',
		}
	},
	stacks(app) {
		app.stack(function Site({ stack }) {
			const site = new NextjsSite(stack, 'prod', {
				// customDomain: {
				// 	domainName: 'app.sofoto.com.br',
				// 	domainAlias: 'app.sofoto.com.br',
				// 	isExternalDomain: true,
				// },
			})

			stack.addOutputs({
				SiteUrl: site.url,
			})
		})
	},
} satisfies SSTConfig
