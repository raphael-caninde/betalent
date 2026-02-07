/* eslint-disable @typescript-eslint/ban-types */
import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { GoogleDriveModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const googleDriveRepository = createApi({
	reducerPath: 'googleDriveRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['GoogleDrive'],
	endpoints: (builder) => ({
		uploadFromFolder: builder.mutation<
			GoogleDriveModel.GoogleDriveUploadResponse,
			{}
		>({
			query: () => ({
				url: `google-drive/folders`,
				method: 'GET',
			}),
			invalidatesTags: ['GoogleDrive'],
		}),
		connectGoogleDrive: builder.mutation<
			GoogleDriveModel.GoogleDriveConnectResponse,
			{}
		>({
			query: () => ({
				url: 'google-drive/connect',
				method: 'GET',
			}),
			invalidatesTags: ['GoogleDrive'],
		}),

		credencialsGoogleDrive: builder.query<
			GoogleDriveModel.GoogleDriveCredencialsResponse,
			{}
		>({
			query: () => ({
				url: `google-drive/credentials`,
				method: 'GET',
				invalidatesTags: ['BannerImage', 'Logo'],
			}),
		}),

		saveGoogleDriveFolders: builder.mutation<{}, string>({
			query: (rootFolderId) => ({
				url: `google-drive/folders`,
				method: 'POST',
				body: { rootFolderId },
				invalidatesTags: ['BannerImage', 'Logo'],
			}),
		}),
	}),
})

export default googleDriveRepository
