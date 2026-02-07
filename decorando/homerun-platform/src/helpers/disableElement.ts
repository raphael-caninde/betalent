export default function disableElement(disabled: boolean | undefined) {
	return {
		'aria-disabled': disabled,
		disabled,
		tabIndex: disabled ? -1 : 0,
	}
}
