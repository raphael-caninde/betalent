type CheckboxProps = {
  isChecked: boolean
  onCheck?: () => void
  onRemove?: () => void
}

export const Checkbox = ({ onCheck, onRemove, isChecked }: CheckboxProps) => {
  const onClick = () => {
    if (isChecked) {
      if (onRemove) {
        onRemove()
      }
    } else {
      if (onCheck) {
        onCheck()
      }
    }
  }

  return (
    <label className="inline-flex cursor-pointer items-center">
      <input type="checkbox" className="sr-only" />
      <div
        className={`h-6 w-6 rounded border-2 ${isChecked ? 'border-primary-800 bg-primary-800' : 'border-black-base'}`}
        onClick={onClick}
        onKeyDown={onClick}
      >
        {isChecked && (
          <svg
            className="relative top-[-2px] left-[-2px] h-6 w-6 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </label>
  )
}
