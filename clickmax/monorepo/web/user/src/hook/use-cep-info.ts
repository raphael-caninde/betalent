import { useState } from 'react'

interface CepInfo {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  estado?: string
  regiao?: string
  ibge: string
  gia?: string
  ddd: string
  siafi: string
}

export default function useCepInfo() {
  const [error, setError] = useState<boolean>(false)

  async function getCepInfo(cepNumber: string): Promise<CepInfo | null> {
    setError(false)

    if (cepNumber.replace(/\D/g, '').length === 8) {
      const apiUrl = `https://viacep.com.br/ws/${cepNumber}/json/`
      const response = await fetch(apiUrl)
      if (!response.ok) {
        setError(true)
        return null
      }
      const data: CepInfo & { erro?: boolean } = await response.json()

      if (data.erro) {
        setError(true)
        return null
      }
      return data
    }
    setError(true)
    return null
  }

  return {
    getCepInfo,
    error,
  }
}
