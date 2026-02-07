import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface State {
	total: number
	processed: number
	progress: number
	failed: Array<string>
}

export interface UploadImageState {
	uploading: State
	preparing: State
}

const initialState: UploadImageState = {
	uploading: {
		total: 0,
		processed: 0,
		progress: 0,
		failed: [],
	},
	preparing: {
		total: 0,
		processed: 0,
		progress: 0,
		failed: [],
	},
}

export const uploadImage = createSlice({
	name: 'uploadImage',
	initialState,
	reducers: {
		init: (
			state,
			{
				payload: { total, step },
			}: PayloadAction<{ total: number; step: 'preparing' | 'uploading' }>
		) => {
			const currentState = state[step]

			currentState.total = total
		},

		processed: (
			state,
			{
				payload: { step, error },
			}: PayloadAction<{
				step: 'preparing' | 'uploading'
				error?: { filename: string }
			}>
		) => {
			const currentState = state[step]

			const progress = Math.round(
				((currentState.processed + 1) / currentState.total) * 100
			)

			currentState.processed += 1
			currentState.progress = progress

			if (error) {
				currentState.failed = [...currentState.failed, error.filename]
			}

			return undefined
		},

		reset: () => initialState,
	},
})

export const uploadImageCreators = uploadImage.actions

export const uploadImageReducer = uploadImage.reducer
