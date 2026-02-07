import axios from 'axios'

import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'

export const CepService = {
  getCep: async ({ cep }: CepParams) => {
    try {
      const { data } = await axios.get(`https://viacep.com.br/ws/${cep}/json/`)

      return {
        completeAddress: data.logradouro,
        neighborhood: data.bairro,
        city: data.localidade,
        state: data.uf
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface CepParams {
  cep: string
}
