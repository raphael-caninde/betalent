import {
	authRepository,
	eventRepository,
	filtersRepository,
	forgotPasswordRepository,
	imageGroupRepository,
	previewRepository,
	userRepository,
	tagRepository,
	orderRepository,
	teamRepository,
	clientRepository,
	watermarkRepository,
	gatewayRepository,
} from '@/repositories'
import eventsReportRepository from '@/repositories/eventsReport'
import mercadopagoRepository from '@/repositories/mercadoPagoRepository'
import priceRepository from '@/repositories/priceRepository'
import productRepository from '@/repositories/productRepository'
import { configureStore } from '@reduxjs/toolkit'

import { authReducer } from './ducks/auth'
import { groupReducer } from './ducks/group'
import { navigationReducer } from './ducks/navigation'
import { uploadImageReducer } from './ducks/uploadImage'
import { errorMiddleware } from './middlewares/error'
import googleDriveRepository from '@/repositories/googleDriveRepository'

export const store = configureStore({
	reducer: {
		auth: authReducer,
		group: groupReducer,
		navigation: navigationReducer,
		uploadImage: uploadImageReducer,
		[authRepository.reducerPath]: authRepository.reducer,
		[eventRepository.reducerPath]: eventRepository.reducer,
		[filtersRepository.reducerPath]: filtersRepository.reducer,
		[forgotPasswordRepository.reducerPath]: forgotPasswordRepository.reducer,
		[userRepository.reducerPath]: userRepository.reducer,
		[orderRepository.reducerPath]: orderRepository.reducer,
		[tagRepository.reducerPath]: tagRepository.reducer,
		[previewRepository.reducerPath]: previewRepository.reducer,
		[imageGroupRepository.reducerPath]: imageGroupRepository.reducer,
		[teamRepository.reducerPath]: teamRepository.reducer,
		[clientRepository.reducerPath]: clientRepository.reducer,
		[productRepository.reducerPath]: productRepository.reducer,
		[watermarkRepository.reducerPath]: watermarkRepository.reducer,
		[priceRepository.reducerPath]: priceRepository.reducer,
		[mercadopagoRepository.reducerPath]: mercadopagoRepository.reducer,
		[eventsReportRepository.reducerPath]: eventsReportRepository.reducer,
		[gatewayRepository.reducerPath]: gatewayRepository.reducer,
		[googleDriveRepository.reducerPath]: googleDriveRepository.reducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({ serializableCheck: false })
			.concat(
				authRepository.middleware,
				eventRepository.middleware,
				filtersRepository.middleware,
				forgotPasswordRepository.middleware,
				orderRepository.middleware,
				userRepository.middleware,
				tagRepository.middleware,
				previewRepository.middleware,
				imageGroupRepository.middleware,
				teamRepository.middleware,
				clientRepository.middleware,
				productRepository.middleware,
				watermarkRepository.middleware,
				mercadopagoRepository.middleware,
				priceRepository.middleware,
				eventsReportRepository.middleware,
				gatewayRepository.middleware,
				googleDriveRepository.middleware
			)
			.concat(errorMiddleware),
})

export type RootState = ReturnType<typeof store.getState>
