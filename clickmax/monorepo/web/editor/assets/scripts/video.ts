/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    YT: any
    PandaPlayer: any
  }
}

interface PlayerInfo {
  elementId: string
  videoId: string
}

enum Providers {
  youtube = 'youtube',
  panda = 'panda',
}

class CmVideoUtils {
  static convertToSeconds(timeString: string) {
    const timeArray = timeString.split(':')

    const hours = Number.parseInt(timeArray[0] || '', 10)
    const minutes = Number.parseInt(timeArray[1] || '', 10)
    const seconds = Number.parseInt(timeArray[2] || '', 10)

    const totalSeconds = hours * 3600 + minutes * 60 + seconds

    return totalSeconds
  }
  private static getElementsFromStringId(stringId: string) {
    const elementsId = stringId.split(',')
    return elementsId.map((id) => document.getElementById(id)).filter(Boolean)
  }

  static hideElements(stringOfElementsId: string) {
    const elements = this.getElementsFromStringId(stringOfElementsId)

    elements.forEach((element) => {
      element?.classList.add('not-visible')
    })
  }

  static showElements(stringOfElementsId: string) {
    const elements = this.getElementsFromStringId(stringOfElementsId)

    elements.forEach((element) => {
      element?.classList.remove('not-visible', 'start-hidden')
    })
  }

  static onTimeUpdate(time: number, playerElement: HTMLElement) {
    if (!isEditor) {
      const timer = playerElement.getAttribute('data-timer')
      const timerParsed = this.convertToSeconds(timer || '')

      if (time >= timerParsed) {
        const elementsToShow = playerElement.getAttribute('data-show') || ''
        const elementsToHide = playerElement.getAttribute('data-hide') || ''

        this.hideElements(elementsToHide)
        this.showElements(elementsToShow)

        return { ended: true }
      }
    }

    return { ended: false }
  }

  static elementHasTimer(element: HTMLElement) {
    return element.hasAttribute('data-timer')
  }

  static getVideosFromProvider(provider: Providers) {
    return document.querySelectorAll(`iframe[data-provider="${provider}"]`)
  }

  private static handleBlocker(blocker: HTMLElement, onResetPlayer: () => void) {
    if (blocker) {
      blocker.classList.remove('not-visible')

      blocker.onclick = () => {
        const blockState = blocker.getAttribute('data-state')
        const blockPause = blockState === 'block'

        if (blockPause) {
          return
        }

        if (blockState === 'will-block') {
          blocker.setAttribute('data-state', 'block')
          blocker.innerHTML = ''
        } else {
          blocker.remove()
        }

        onResetPlayer()
      }
    }
  }

  static handleReady({
    iframe,
    resetPlayer,
    stopVideo,
    muteVideo,
  }: {
    iframe: HTMLIFrameElement
    resetPlayer: () => void
    stopVideo: () => void
    muteVideo: () => void
  }) {
    iframe.setAttribute('data-player-state', 'ready')

    const provider = iframe.getAttribute('data-provider')
    const cmVideo = iframe.parentElement
    const queryParams = new URLSearchParams(iframe.src)
    const autoplayIsOn = (() => {
      switch (provider) {
        case Providers.youtube: {
          return queryParams?.get('autoplay') === '1'
        }
        case Providers.panda: {
          return queryParams?.get('autoplay') === 'true'
        }
      }
      return
    })()

    if (autoplayIsOn) {
      muteVideo()

      if (isEditor) {
        stopVideo()

        return
      }

      const blocker = cmVideo?.querySelector<HTMLDivElement>('.cm-video-blocker')

      if (blocker) {
        this.handleBlocker(blocker, resetPlayer)
      }
    }
  }
}

class CmYoutubeVideo {
  readonly player: any
  private playerInterval: NodeJS.Timeout | undefined
  private intervalEnded = false

  constructor(playerInfo: PlayerInfo) {
    this.player = new window.YT.Player(playerInfo.elementId, {
      events: {
        onReady: () => this.onReady(),
        onStateChange: (event: any) => this.onStateChange(event),
      },
    })
  }

  private onReady() {
    const iframe = this.player.g

    CmVideoUtils.handleReady({
      iframe,
      resetPlayer: () => {
        this.player.unMute()
        this.player.seekTo(0)
      },
      stopVideo: () => {
        this.player.stopVideo()
      },
      muteVideo: () => {
        this.player.mute()
      },
    })
  }

  private onStateChange(event: any) {
    const iframe = this.player.g
    const cmVideo = iframe.parentElement
    const blocker = cmVideo.querySelector('.cm-video-blocker')

    const hasTimer = CmVideoUtils.elementHasTimer(iframe)

    switch (event.data) {
      case window.YT.PlayerState.PLAYING: {
        if (blocker) {
          const blockState = blocker.getAttribute('data-state')

          if (!blockState || blockState !== 'block') return
        }

        if (hasTimer && !this.intervalEnded) {
          clearInterval(this.playerInterval)

          this.playerInterval = setInterval(() => {
            const time = this.player.getCurrentTime()

            const { ended } = CmVideoUtils.onTimeUpdate(time, iframe)

            if (ended) {
              clearInterval(this.playerInterval)
              this.intervalEnded = true
            }
          }, 1000)
        }

        break
      }
      default: {
        clearInterval(this.playerInterval)

        break
      }
    }
  }
}

const CmYoutubeHandler = {
  videos: CmVideoUtils.getVideosFromProvider(Providers.youtube),
  init() {
    const iframeApi = document.createElement('script')
    iframeApi.src = 'https://www.youtube.com/iframe_api'
    firstScriptTag.parentNode?.insertBefore(iframeApi, firstScriptTag)
  },
}

function onYouTubeIframeAPIReady() {
  CmYoutubeHandler.videos.forEach((video) => {
    const videoId = video.getAttribute('data-video-id')

    if (!videoId) return

    new CmYoutubeVideo({
      elementId: video.id,
      videoId,
    })
  })
}
;(window as any).onYouTubeIframeAPIReady = onYouTubeIframeAPIReady

CmYoutubeHandler.init()

class CmPandaVideo {
  readonly player: any
  private iframe: HTMLIFrameElement | undefined
  private playerInterval: NodeJS.Timeout | undefined
  private intervalEnded = false

  constructor(playerInfo: PlayerInfo) {
    const iframePanda = document.getElementById(playerInfo.elementId) as HTMLIFrameElement

    this.player = new window.PandaPlayer(playerInfo.elementId, {
      onReady: () => this.onReady(),
    })

    if (isVunelInPandaProvider(iframePanda.src)) {
      this.player.onReady()
    }
  }

  onReady() {
    this.iframe = document.getElementById(this.player.element_id) as HTMLIFrameElement

    const isVunelProvider = /vunel.com/.test(this.iframe.src)

    window.addEventListener('message', (event) => {
      if (isVunelProvider) {
        const { data } = event

        this.onStateChangeVunel(data.message, data.currentTime)
      }
    })

    CmVideoUtils.handleReady({
      iframe: this.iframe,
      resetPlayer: () => {
        this.player.setVolume(1)
        this.player.setCurrentTime(0)
      },
      stopVideo: () => {
        this.player.pause()
      },
      muteVideo: () => {
        this.player.setVolume(0)
      },
    })

    this.player.onEvent(({ message }: any) => {
      this.onStateChange(message)
    })
  }

  onStateChange(message: string) {
    if (isEditor) {
      this.player.pause()
      return
    }

    const cmVideo = this.iframe!.parentElement
    const blocker = cmVideo?.querySelector('.cm-video-blocker')

    const hasTimer = CmVideoUtils.elementHasTimer(this.iframe!)

    switch (message) {
      case 'panda_play': {
        if (blocker) {
          const blockState = blocker.getAttribute('data-state')

          if (!blockState || blockState !== 'block') return
        }

        if (hasTimer && !this.intervalEnded) {
          clearInterval(this.playerInterval)

          this.playerInterval = setInterval(() => {
            const time = this.player.getCurrentTime()

            const { ended } = CmVideoUtils.onTimeUpdate(time, this.iframe!)

            if (ended) {
              clearInterval(this.playerInterval)
              this.intervalEnded = true
            }
          }, 1000)
        }

        break
      }
      case 'panda_pause':
      case 'panda_error':
      case 'panda_ended': {
        clearInterval(this.playerInterval)
        break
      }
      default: {
        break
      }
    }
  }

  onStateChangeVunel(message: string, currentTime: number) {
    if (isEditor) {
      this.player.pause()
      return
    }

    const cmVideo = this.iframe!.parentElement
    const blocker = cmVideo?.querySelector('.cm-video-blocker')

    const hasTimer = CmVideoUtils.elementHasTimer(this.iframe!)

    switch (message) {
      case 'vunel_timeupdate': {
        if (blocker) {
          const blockState = blocker.getAttribute('data-state')

          if (!blockState || blockState !== 'block') return
        }

        if (hasTimer && !this.intervalEnded) {
          const { ended } = CmVideoUtils.onTimeUpdate(currentTime || 0, this.iframe!)

          if (ended) {
            clearInterval(this.playerInterval)
            this.intervalEnded = true
          }
        }

        break
      }
      case 'vunel_pause':
      case 'vunel_error':
      case 'vunel_ended': {
        clearInterval(this.playerInterval)
        break
      }
      default: {
        break
      }
    }
  }
}

const CmPandaHandler = {
  videos: CmVideoUtils.getVideosFromProvider(Providers.panda),
  init() {
    const iframeApi = document.createElement('script')
    iframeApi.src = 'https://player.pandavideo.com.br/api.v2.js'
    iframeApi.async = true
    iframeApi.onload = () => this.onPandaIframeAPIReady()
    firstScriptTag.parentNode?.insertBefore(iframeApi, firstScriptTag)
  },
  onPandaIframeAPIReady() {
    this.videos.forEach((video) => {
      const videoId = video.getAttribute('data-video-id')

      if (!videoId) return

      new CmPandaVideo({
        elementId: video.id,
        videoId,
      })
    })
  },
}

CmPandaHandler.init()

window.parent?.addEventListener('load-video', (event) => {
  if (!isEditor) return
  const customEvent = event as CustomEvent<{
    iframeId: string
    videoId: string | null
  }>

  const data = customEvent.detail

  const iframeId = data.iframeId
  const videoId = data.videoId
  const iframe = document.getElementById(iframeId)

  if (!iframe || !videoId) return

  if (iframe.getAttribute('data-player-state') === 'ready') return

  const provider = iframe.getAttribute('data-provider')

  const payload = { elementId: iframeId, videoId }

  switch (provider) {
    case Providers.youtube: {
      new CmYoutubeVideo(payload)
      break
    }
    case Providers.panda: {
      new CmPandaVideo(payload)
    }
  }
})

function isVunelInPandaProvider(videoSrc: string): boolean {
  return /vunel.com/.test(videoSrc)
}
