import { Modal } from '@/components/organisms'
import { ActionError } from '@/helpers'
import NiceModal from '@ebay/nice-modal-react'
import { isRejectedWithValue, Middleware } from '@reduxjs/toolkit'

const endpointsToSkip = {
	previewRepository: [
		'getSignedUploadUrl',
		'sendImageToS3',
		'sendImageToServer',
		'verifyTags',
	],
	tagRepository: ['delete'],
	userRepository: ['delete'],
	orderRepository: ['create', 'verify'],
}

const formattedEndpointsToSkip = Object.entries(endpointsToSkip)
	.reduce(
		(acc, [key, value]) => {
			const endpoints = value.map((val) => `${key}/${val}`)

			return [...acc, ...endpoints]
		},
		['']
	)
	.filter(Boolean)

export const errorMiddleware: Middleware = () => (next) => (action) => {
	if (isRejectedWithValue(action)) {
		const { endpointName } = action.meta.arg

		const repositoryName = action.type.split('/').filter(Boolean)[0]
		const serviceName = `${repositoryName}/${endpointName}`

		action.serviceName = serviceName

		if (formattedEndpointsToSkip.includes(serviceName)) {
			return next(action)
		}

		// treat error with modal
		const { error } = new ActionError(action)

		if (error.payload) {
			void NiceModal.show(Modal.Error, error.payload)
		}
	}

	return next(action)
}
