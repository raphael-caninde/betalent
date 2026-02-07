import { memo } from 'react'

type VideoItemProps = {
  item: string
}

const videosReels = [
  '680d5e4e-767b-4faa-a7ec-414ab4053202',
  '41948c00-392d-4d02-ae43-7477a0e5130f',
  '6aa11d6b-b207-456f-8a7d-44eb5e67ad73',
  '1c08b835-9994-4215-bb03-3b36555fa50e',
  'c8d2d6bb-fcdc-4c66-a79f-52943e7328c7',
  '3c848294-ab31-494b-9022-3831223c1234',
  '9b2111db-9727-433f-b05b-96661586bbcf',
]

const VideoItem = memo(function VideoItem({ item }: VideoItemProps) {
  return (
    <div className="aspect-[9/16] min-w-[240px] max-md:min-w-[190px]" key={Math.random()}>
      <iframe
        title="reel"
        className="h-full w-full rounded-md"
        src={`https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=${item}&saveProgress=false&autoplay=true`}
        frameBorder="0"
      />
    </div>
  )
})

export function ReelsCarousel() {
  return (
    <div className="flex animate-scroll-infinite gap-6">
      {[...videosReels, ...videosReels].map((item) => (
        <VideoItem key={item} item={item} />
      ))}
    </div>
  )
}
