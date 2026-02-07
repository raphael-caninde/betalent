import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface GroupState {
	isAddTagsMode: boolean
	isDeleteMode: boolean
	items: Array<number>
	resetPage: boolean
}

const initialState: GroupState = {
	items: [],
	resetPage: false,
	isAddTagsMode: false,
	isDeleteMode: false,
}

export const groupSlice = createSlice({
	name: 'group',
	initialState,
	reducers: {
		add: (
			state,
			{
				payload: { id, addTag },
			}: PayloadAction<{ id: number; addTag: boolean }>
		) => {
			const newState = [...state.items]

			const alreadyExists = newState.includes(id)

			if (alreadyExists) {
				return
			}

			newState.push(id)

			state.items = newState

			if (addTag) {
				state.isAddTagsMode = true
			}
		},

		remove: (state, { payload }: PayloadAction<number>) => {
			const newState = [...state.items].filter((item) => item !== payload)

			state.items = newState
		},

		setResetPage: (state, { payload }: PayloadAction<boolean>) => {
			state.resetPage = payload
		},

		success: (state) => {
			state.isAddTagsMode = false
			state.isDeleteMode = false
			state.items = []
			state.resetPage = true
		},

		setDeleteMode: (state, { payload }: PayloadAction<boolean>) => {
			state.isDeleteMode = payload
			if (payload) {
				state.isAddTagsMode = false
			}
		},

		selectAll: (state, { payload }: PayloadAction<Array<number>>) => {
			state.items = payload
		},

		deselectAll: (state) => {
			state.items = []
		},

		reset: () => initialState,
	},
})

export const groupCreators = groupSlice.actions

export const groupReducer = groupSlice.reducer
