import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'

import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../Accordion'
import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'

const seasonLabel = {
  1: 'seasons.1.title',
  2: 'seasons.2.title',
  3: 'seasons.3.title',
  4: 'seasons.4.title',
  5: 'seasons.5.title',
}

const listVideos = [
  {
    id: '458408d3-a855-402c-b90b-dca4955706f5',
    season: 1,
    title: 'seasons.1.videos.1.title',
    description: 'seasons.1.videos.1.description',
    time: 60 * 5,
  },
  {
    id: '73e1da87-d86b-4b4d-903e-0ca5af35664f',
    season: 1,
    title: 'seasons.1.videos.2.title',
    description: 'seasons.1.videos.2.description',
    time: 60 * 10,
  },
  {
    id: '23176512-fd75-4b7e-a61b-434b49f6e39d',
    season: 1,
    title: 'seasons.1.videos.3.title',
    description: 'seasons.1.videos.3.description',
    time: 60 * 1,
  },
  {
    id: 'b0281914-6c03-436b-8ce7-4001a451f7ae',
    season: 2,
    title: 'seasons.2.videos.1.title',
    description: 'seasons.2.videos.1.description',
    time: 60 * 9,
  },
  {
    id: 'a0fb3f90-65ad-4eea-a167-f0c1976a4655',
    season: 2,
    title: 'seasons.2.videos.2.title',
    description: 'seasons.2.videos.2.description',
    time: 60 * 10,
  },
  {
    id: '1b999dc7-61f1-4f30-9bd5-637fb2331d4a',
    season: 2,
    title: 'seasons.2.videos.3.title',
    description: 'seasons.2.videos.3.description',
    time: 60 * 1,
  },
  {
    id: 'c02d960f-222e-455d-aa28-15e12aedad02',
    season: 2,
    title: 'seasons.2.videos.4.title',
    description: 'seasons.2.videos.4.description',
    time: 60 * 5,
  },
  {
    id: '7727d41e-494f-4b58-9ccd-e4026125db81',
    season: 2,
    title: 'seasons.2.videos.5.title',
    description: 'seasons.2.videos.5.description',
    time: 60 * 2,
  },
  {
    id: '530a4855-08bc-4797-81ef-9d7d7615da25',
    season: 3,
    title: 'seasons.3.videos.1.title',
    description: 'seasons.3.videos.1.description',
    time: 60 * 15,
  },
  {
    id: 'f475d15a-6a72-439f-a65b-a52be037a389',
    season: 3,
    title: 'seasons.3.videos.2.title',
    description: 'seasons.3.videos.2.description',
    time: 60 * 11,
  },
  {
    id: '971a9b5e-a611-459c-aa46-61973001ff0e',
    season: 4,
    title: 'seasons.4.videos.1.title',
    description: 'seasons.4.videos.1.description',
    time: 60 * 3,
  },
  {
    id: 'b73d93b7-dc6a-4c69-8d52-fdc9188d0547',
    season: 4,
    title: 'seasons.4.videos.2.title',
    description: 'seasons.4.videos.2.description',
    time: 60 * 6,
  },
  {
    id: '3eda8b32-d7b3-48bb-ae82-6aa0a4246c29',
    season: 4,
    title: 'seasons.4.videos.3.title',
    description: 'seasons.4.videos.3.description',
    time: 60 * 6,
  },
  {
    id: '780144c2-ae8f-4db2-a59b-8ca5d899ff34',
    season: 5,
    title: 'seasons.5.videos.1.title',
    description: 'seasons.5.videos.1.description',
    time: 57,
  },
]

function formatTime (seconds) {
  const hrs = Math.floor(seconds / 3600).toString().padStart(2, '0')
  const mins = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0')
  const secs = Math.floor(seconds % 60).toString().padStart(2, '0')
  return `${hrs}:${mins}:${secs}`
}

export default function Playlist () {
  const t = useTranslations('Welcome.Body.Playlist')
  const [video, setVideo] = useState(listVideos[0])
  const [season, setSeason] = useState(seasonLabel[listVideos[0].season])

  const nextVideo = listVideos[listVideos.findIndex(item => item.id === video.id) + 1]
  const previousVideo = listVideos[listVideos.findIndex(item => item.id === video.id) - 1]

  const iframeRef = useRef(null)

  useEffect(() => {
    setSeason(seasonLabel[video?.season])

    const script = document.createElement('script')
    script.src = 'https://player.pandavideo.com.br/api.js'
    script.async = true
    document.body.appendChild(script)

    script.onload = () => {
      window.onPandaPlayerApiLoad = () => {
        const player = new window.PandaPlayer('panda-player', {
          onReady: () => {
            document.getElementById('play').onclick = () => player.play()
            document.getElementById('pause').onclick = () => player.pause()
          },
        })
      }
      window.onPandaPlayerApiLoad()
    }

    return () => {
      document.body.removeChild(script)
    }
  }, [video?.id])

  const seasons = listVideos.reduce((acc, aula) => {
    const { season, ...rest } = aula

    if (!acc[season]) {
      acc[season] = []
    }

    acc[season].push(rest)

    return acc
  }, {})

  const listSeason = Object.values(seasons)

  return (
    <section className='flex flex-col gap-8 px-8 py-6 bg-[#0D1F3D] rounded-2xl'>
      <span className='w-full text-[32px] font-semibold text-white leading-tight'>
        {t('title')}
      </span>
      <div className='flex items-start gap-2.5'>
        <div className='flex flex-col w-full'>
          <div className='aspect-video w-full h-auto'>
            <iframe
              ref={iframeRef}
              id='panda-player'
              width='998'
              height='561'
              className='w-full h-full rounded-lg'
              src={`https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=${video?.id}`}
              title='Aula Curso'
              frameBorder='0'
              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
              referrerPolicy='strict-origin-when-cross-origin'
              allowFullScreen
            />
          </div>

          <div className="flex flex-col gap-6 mt-8 px-3">
            <div className='flex justify-between items-center'>
              <span className='font-bold text-xl leading-tight text-white'>
                {t(video?.title)}
              </span>

              <div className='flex items-stretch gap-[0.70px]'>
                <button disabled={!previousVideo?.id} onClick={() => setVideo(previousVideo)} type='button' className='flex items-center gap-2 p-2.5 stroke-white hover:stroke-white/70 text-white hover:text-white/70 bg-[#1D2E4E] hover:disabled:text-white disabled:bg-gray-700 disabled:cursor-not-allowed rounded-l'>
                  <Icons.ChevronRight className='rotate-180 m-2' />
                </button>
                <button disabled={!nextVideo?.id} onClick={() => setVideo(nextVideo)} type='button' className='flex items-center gap-2 p-2.5 stroke-white hover:stroke-white/70 text-white hover:text-white/70 bg-[#1D2E4E] hover:disabled:text-white disabled:bg-gray-700 disabled:cursor-not-allowed rounded-r'>
                  <span className='font-semibold text-xs leading-snug uppercase'>{t('nextVideo')}</span>
                  <Icons.ChevronRight className='m-2' />
                </button>
              </div>
            </div>

            <p className='font-medium text-base leading-tight text-white/80'>{t(video?.description)}</p>
          </div>
        </div>
        <div className='relative flex flex-col gap-2 max-w-[360px] max-h-[600px] h-full overflow-hidden px-5 py-6 bg-[#0A1932] rounded-lg'>
          <span className='font-normal text-xl text-white leading-tight'>
            {t('subtitle')}
          </span>
          <div className='flex flex-col flex-1 overflow-y-auto'>
            <Accordion value={season} onValueChange={value => setSeason(value)} defaultValue={season} type='single'>
              {listSeason?.map((item, index) => (
                <AccordionItem className='border-b border-white/30' key={seasonLabel[index + 1]} value={seasonLabel[index + 1]}>
                  <AccordionTrigger className='!no-underline'>
                    <div className='flex items-center justify-start gap-4'>
                      <div className='flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-[#0D1F3D]'>
                        <span className='font-bold text-base leading-snug text-white'>{index + 1}</span>
                      </div>
                      <span className='text-left font-medium text-base leading-snug text-white'>
                        {t(seasonLabel[index + 1])}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className='flex flex-col gap-4'>
                    {item?.map(item2 => (
                      <div
                        key={item2?.id}
                        className='group-thumb flex items-center gap-3 flex-1 p-2 rounded-md cursor-pointer'
                        onClick={() => setVideo(item2)}
                      >
                        <img
                          className='aspect-video w-[128px] h-auto rounded-md'
                          src={`https://b-vz-2cdebb25-226.tv.pandavideo.com.br/${item2?.id}/thumbnail.jpg`}
                          alt='Thumbnail Curso'
                          width={200}
                          height={92}
                        />

                        <div className='flex flex-col gap-1'>
                          <span
                            className={cn(
                              'font-normal text-base text-white group-thumb-hover:text-primary-minus',
                              {
                                'text-primary-minus': item2?.id === video?.id,
                              },
                            )}
                          >
                            {t(item2.title)}
                          </span>
                          <div className='flex items-center gap-1 text-[#4F4F63]'>
                            <Icons.Clock2 />
                            <span className='font-normal text-sm text-[#4F4F63]'>{formatTime(item2.time)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-b from-[#0D1F3D]/30 to-[#0D1F3D] h-11' />
        </div>
      </div>
    </section>
  )
}
