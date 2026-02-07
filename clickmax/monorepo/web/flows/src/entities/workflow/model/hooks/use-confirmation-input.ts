import { useState } from 'react'

function removeWhitespaces(text: string) {
  return text.trim().replace(/\s+/g, ' ')
}

export function useConfirmationInput(initial: string) {
  const [input, setInput] = useState('')

  const display = removeWhitespaces(initial)
  const isValid = display === removeWhitespaces(input)

  return { input, setInput, display, isValid }
}
