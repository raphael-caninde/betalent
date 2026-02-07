const ElevioApi = {
  /**
   *
   * @param {{articleId:string, locale:string}} payload
   */
  async article ({ articleId, locale }) {
    const thisLocale = locale === 'pt' ? 'pt-br' : 'en'
    const url = `${process.env.NEXT_PUBLIC_ELEVIO_URL}/article/${process.env.NEXT_PUBLIC_ELEVIO_ID}/${thisLocale}/${articleId}`

    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_ELEVIO_AUTHORIZATION}`,
        'x-api-key': process.env.NEXT_PUBLIC_ELEVIO_KEY
      },
    })

    const data = await response.json()

    if (response) {
      return data.results[0]
    }

    return {}
  },
  /**
   *
   * @param {{categoryId:string}} payload
   */
  async category ({ categoryId }) {
    const url = `${process.env.NEXT_PUBLIC_ELEVIO_URL}/categories/${process.env.NEXT_PUBLIC_ELEVIO_ID}/pt-br/${categoryId}`

    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_ELEVIO_AUTHORIZATION}`,
        'x-api-key': process.env.NEXT_PUBLIC_ELEVIO_KEY
      },
    })

    const data = await response.json()

    if (response) {
      return data.categories[0]
    }

    return {}
  },
}

export default ElevioApi
