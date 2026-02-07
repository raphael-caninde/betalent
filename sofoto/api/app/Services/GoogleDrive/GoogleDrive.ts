/* eslint-disable camelcase */
import Env from '@ioc:Adonis/Core/Env'
import axios from 'axios'
import { DateTime } from 'luxon'

import GoogleAuth from 'App/Models/GoogleAuth'

interface GoogleTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export default class GoogleDrive {
  private clientId = Env.get('GOOGLE_CLIENT_ID')

  private clientSecret = Env.get('GOOGLE_CLIENT_SECRET')

  private redirectUri = Env.get('GOOGLE_REDIRECT_URI')

  constructor(private tokens?: GoogleTokens) {}

  public getAuthUrl(userId: string) {
    const params = new URLSearchParams({
      client_id: this.clientId,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/drive',
      redirect_uri: this.redirectUri,
      access_type: 'offline',
      prompt: 'consent',
      state: userId,
    })

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  }

  public async getTokens(code: string) {
    try {
      const response = await axios.post(
        'https://oauth2.googleapis.com/token',
        {
          client_id: this.clientId,
          client_secret: this.clientSecret,
          redirect_uri: this.redirectUri,
          code,
          grant_type: 'authorization_code',
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      )

      return {
        access_token: response.data.access_token,
        refresh_token: response.data.refresh_token,
        token_type: response.data.token_type,
        expiry_date: response.data.expires_in,
      }
    } catch (error) {
      throw error
    }
  }

  public async refreshAccessToken(refreshToken: string) {
    try {
      const response = await axios.post(
        'https://oauth2.googleapis.com/token',
        {
          client_id: this.clientId,
          client_secret: this.clientSecret,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      )

      return {
        access_token: response.data.access_token,
        token_type: response.data.token_type,
        expires_in: response.data.expires_in,
        refresh_token: response.data.refresh_token || refreshToken,
      }
    } catch (error) {
      throw error
    }
  }

  public async ensureValidToken(googleAuth: GoogleAuth): Promise<GoogleAuth | null> {
    const now = DateTime.now()
    const tokenExpiresIn5Min = googleAuth.expiresAt.minus({ minutes: 5 })

    if (now < tokenExpiresIn5Min) {
      return googleAuth
    }

    const newTokens = await this.refreshAccessToken(googleAuth.refreshToken)

    googleAuth.accessToken = newTokens.access_token
    googleAuth.tokenType = newTokens.token_type
    googleAuth.expiresIn = newTokens.expires_in
    googleAuth.expiresAt = DateTime.now().plus({ seconds: newTokens.expires_in })

    if (newTokens.refresh_token !== googleAuth.refreshToken) {
      googleAuth.refreshToken = newTokens.refresh_token
    }

    await googleAuth.save()

    return googleAuth
  }

  private async findFolderByName(rootFolderId: string, folderName: string) {
    const response = await axios.get('https://www.googleapis.com/drive/v3/files', {
      headers: {
        Authorization: `Bearer ${this.tokens!.access_token}`,
      },
      params: {
        q: `'${rootFolderId}' in parents and name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: 'files(id, name, mimeType, createdTime, modifiedTime)',
      },
    })

    const folders = response.data.files

    if (folders.length === 0) {
      throw new Error(`folder '${folderName}' not found`)
    }

    return folders[0]
  }

  private async listFilesInFolderByCode(
    code: string,
    folderId: string
  ): Promise<
    {
      id: string
      name: string
      mimeType: string
      size: number
      webViewLink: string
      imageMediaMetadata: Record<string, unknown>
    }[]
  > {
    try {
      const response = await axios.get('https://www.googleapis.com/drive/v3/files', {
        headers: {
          Authorization: `Bearer ${this.tokens!.access_token}`,
        },
        params: {
          q: `'${folderId}' in parents and name contains '${code}' and trashed=false`,
          fields: 'files(id, name, mimeType, size, webViewLink, imageMediaMetadata)',
          pageSize: 1000,
        },
      })

      return response.data.files
    } catch (error) {
      throw error
    }
  }

  public async getFilesByCode(rootFolderId: string, code: string, takenAt: string) {
    try {
      const folder = await this.findFolderByName(rootFolderId, takenAt)
      const files = await this.listFilesInFolderByCode(code, folder.id)

      return files.map((file) => ({
        id: file.id,
        name: file.name,
        mimeType: file.mimeType,
        size: file.size || 0,
        takenAt:
          ((file.imageMediaMetadata?.date ?? file.imageMediaMetadata?.time) as string) || undefined,
      }))
    } catch (error) {
      throw error
    }
  }

  public async downloadFile(fileId: string) {
    try {
      const response = await axios.get(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        headers: {
          Authorization: `Bearer ${this.tokens!.access_token}`,
        },
        params: {
          alt: 'media',
        },
        responseType: 'stream',
      })

      return response.data
    } catch (error) {
      throw error
    }
  }

  public async deleteFile(fileId: string): Promise<boolean> {
    try {
      await axios.delete(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        headers: {
          Authorization: `Bearer ${this.tokens!.access_token}`,
        },
      })

      return true
    } catch (error) {
      return false
    }
  }
}
