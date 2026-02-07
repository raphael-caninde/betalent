import { useEffect, useState } from 'react'
import { useTextAIContext } from '@/entities/ai/model/context'
import type { TextAiFunctionsType } from '../ui'

export interface UseTextAIProps {
  selectedTypeIA: TextAiFunctionsType
  text: string
}

export const useGenerateTextAI = ({ text, selectedTypeIA }: UseTextAIProps) => {
  const [responseText, setResponseText] = useState<string | undefined>()
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isFinished, setIsFinished] = useState<boolean>(false)

  const { actions: textAIActions } = useTextAIContext()

  useEffect(() => {
    if (text && selectedTypeIA) {
      const handleNewGetTextIA = async () => {
        setIsLoading(true)

        const { data: response, isSuccess } = await textAIActions.getText({
          input: text,
          changeType: selectedTypeIA.type,
        })

        if (isSuccess && response) {
          setResponseText(response)
          setIsLoading(false)
        }
      }

      void handleNewGetTextIA()
    }
  }, [text, selectedTypeIA])

  return {
    isFinished,
    isLoading,
    response: responseText,
    setIsFinished,
  }
}
