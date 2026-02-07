export interface CEPResponse {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  ibge: string
  gia: string
  ddd: string
  siafi: string
}

export async function findCEP(cep: string): Promise<CEPResponse | undefined> {
  if (cep && cep.trim().length === 8) {
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
      if (!response.ok) {
        throw new Error('Falha ao buscar o CEP.')
      }
      const data: CEPResponse = await response.json()

      return data
    } catch (_error) {
      return undefined
    }
  } else {
    return undefined
  }
}
