import { useEffect } from 'react'

export function useToggleSaveButton(show: boolean) {
  useEffect(() => {
    const submitButton = document.querySelector<HTMLButtonElement>('button[form="page-settings"]')!

    submitButton.style.display = show ? 'block' : 'none'

    return () => {
      submitButton.style.display = 'block'
    }
  }, [show])
}
