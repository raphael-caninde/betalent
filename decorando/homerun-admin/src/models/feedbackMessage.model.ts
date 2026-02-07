interface Message {
	title: string
	message: string
	buttonLabel?: string
}

export type FeedbackMessage<T extends string | number | symbol> = Record<
	T,
	Message
>
