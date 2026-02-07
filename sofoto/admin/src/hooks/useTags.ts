import { useState } from 'react'

export default function useTags() {
	const [selectedTeam, setSelectedTeam] = useState<Option<number> | null>(null)
	const [selectedMainType, setSelectedMainType] =
		useState<Option<number> | null>(null)
	const [selectedSubType, setSelectedSubType] = useState<Option<number> | null>(
		null
	)
	const [selectedGenericTags, setSelectedGenericTags] = useState<
		Array<Option<number>>
	>([])
	const [selectedColor, setSelectedColor] = useState<Option<number> | null>(
		null
	)
	const [selectedUser, setSelectedUser] = useState<Option<number> | null>(null)

	return {
		teamTags: {
			selected: selectedTeam,
			dispatch: setSelectedTeam,
			reset: () => setSelectedTeam(null),
		},
		mainTypeTags: {
			selected: selectedMainType,
			dispatch: setSelectedMainType,
			reset: () => setSelectedMainType(null),
		},
		subTypeTags: {
			selected: selectedSubType,
			dispatch: setSelectedSubType,
			reset: () => setSelectedSubType(null),
		},
		genericTags: {
			selected: selectedGenericTags,
			dispatch: setSelectedGenericTags,
			reset: () => setSelectedGenericTags([]),
		},
		colorTags: {
			selected: selectedColor,
			dispatch: setSelectedColor,
			reset: () => setSelectedColor(null),
		},
		userList: {
			selected: selectedUser,
			dispatch: setSelectedUser,
			reset: () => setSelectedUser(null),
		},
	}
}
