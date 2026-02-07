interface ReduceToOptionProps<T> {
	id: number
	title: T
}

function reduceToOption<T>({ id, title }: ReduceToOptionProps<T>) {
	return {
		value: id,
		label: title,
	}
}

export default reduceToOption
