/* eslint-disable camelcase */
import axios from 'axios'
import Env from '@ioc:Adonis/Core/Env'

export async function addContact(
  firstName: string,
  email: string,
  interest: string,
  phone: string
) {
  try {
    const url = `${Env.get('RD_STATION_API_URL')}/email:${encodeURIComponent(email)}`
    const contactExists = await axios
      .get(url, {
        headers: {
          'accept': 'application/json',
          'content-type': 'application/json',
          'authorization': `Bearer ${Env.get('RD_STATION_ACCESS_TOKEN')}`,
        },
      })
      .catch((err) => {
        return err
      })
    if (contactExists.status === 200) {
      const urlAddTag = `${Env.get('RD_STATION_API_URL')}/email:${encodeURIComponent(email)}/tag`

      await axios.post(
        urlAddTag,
        {
          tags: [interest],
        },
        {
          headers: {
            'accept': 'application/json',
            'content-type': 'application/json',
            'authorization': `Bearer ${Env.get('RD_STATION_ACCESS_TOKEN')}`,
          },
        }
      )
    } else {
      await axios.patch(
        url,
        {
          tags: interest ? ['gratuito', interest] : ['gratuito'],
          name: firstName,
          mobile_phone: `+55 ${phone}`,
        },
        {
          headers: {
            'accept': 'application/json',
            'content-type': 'application/json',
            'authorization': `Bearer ${Env.get('RD_STATION_ACCESS_TOKEN')}`,
          },
        }
      )
    }
  } catch (err) {
    if (err.response.status === 401) {
      try {
        const { newAccessToken, newRefreshToken } = await refreshTokens()
        Env.set('RD_STATION_ACCESS_TOKEN', newAccessToken)
        Env.set('RD_STATION_REFRESH_TOKEN', newRefreshToken)

        const url = `${Env.get('RD_STATION_API_URL')}/email:${encodeURIComponent(email)}`
        const contactExists = await axios
          .get(url, {
            headers: {
              'accept': 'application/json',
              'content-type': 'application/json',
              'authorization': `Bearer ${Env.get('RD_STATION_ACCESS_TOKEN')}`,
            },
          })
          .catch((err) => {
            return err
          })
        if (contactExists.status === 200) {
          const urlAddTag = `${Env.get('RD_STATION_API_URL')}/email:${encodeURIComponent(
            email
          )}/tag`

          await axios.post(
            urlAddTag,
            {
              tags: [interest],
            },
            {
              headers: {
                'accept': 'application/json',
                'content-type': 'application/json',
                'authorization': `Bearer ${newAccessToken}`,
              },
            }
          )
        } else {
          await axios.patch(
            url,
            {
              tags: interest ? ['gratuito', interest] : ['gratuito'],
              name: firstName,
              mobile_phone: `+55 ${phone}`,
            },
            {
              headers: {
                'accept': 'application/json',
                'content-type': 'application/json',
                'authorization': `Bearer ${newAccessToken}`,
              },
            }
          )
        }
      } catch (err) {
        throw new Error(err.response.data.errors[0])
      }
    }
  }
}

export async function refreshTokens() {
  try {
    let newRefreshToken = ''
    let newAccessToken = ''
    const newToken = await axios.post(
      `${Env.get('RD_STATION_TOKEN_URL')}`,
      {
        grant_type: 'refresh_token',
        refresh_token: `${Env.get('RD_STATION_REFRESH_TOKEN')}`,
        client_id: `${Env.get('RD_STATION_CLIENT_ID')}`,
        client_secret: `${Env.get('RD_STATION_CLIENT_SECRET')}`,
      },
      {
        headers: {
          'accept': 'application/json',
          'content-type': 'application/json',
          'authorization': `Bearer ${Env.get('RD_STATION_ACCESS_TOKEN')}`,
        },
      }
    )

    if (newToken.status === 200) {
      newAccessToken = newToken.data.access_token
      newRefreshToken = newToken.data.refresh_token

      return {
        newAccessToken,
        newRefreshToken,
      }
    } else {
      throw new Error('token não foi gerado')
    }
  } catch (err) {
    throw new Error(err.response.data.errors)
  }
}
