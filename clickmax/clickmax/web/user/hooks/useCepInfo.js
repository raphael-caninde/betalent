'use client'
import { useState } from 'react'

export default function useCepInfo () {
  const [error, setError] = useState(false)

  async function getCepInfo (cepNumber) {
    try {
      setError(false)

      if (cepNumber.replace(/\D/g, '').length === 8) {
        const apiUrl = `https://viacep.com.br/ws/${cepNumber}/json/`
        const response = await fetch(apiUrl)
        const data = await response.json()

        if (data.erro) {
          setError(true)
          return null
        }
        return data
      } else {
        setError(true)
        return null
      }
    } catch (error) {
      setError(true)
      return null
    }
  }

  return {
    getCepInfo,
    error
  }
}
