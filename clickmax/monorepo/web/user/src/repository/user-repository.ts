export const userRepository = {
  signed: async (
    signedUrl: string,
    payload: {
      method: string
      body: File
    },
  ) => {
    try {
      const response = await fetch(signedUrl, payload)

      return response
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
}
