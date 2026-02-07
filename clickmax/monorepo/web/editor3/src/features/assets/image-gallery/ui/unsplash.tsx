import type { SearchUnsplashImages2xx } from '@clickmax/editor-sdk'
import { useDebounce } from '@uidotdev/usehooks'
import { useEffect, useState } from 'react'
import InfiniteScroll from 'react-infinite-scroll-component'
import Lottie from 'react-lottie'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { useAssetContext } from '@/entities/asset/model/context'
import { cn } from '@/shared/lib/classnames'
import { UnsplashIcon } from '@/shared/ui/icons'
import { InputSearch } from '@/shared/ui/input-search'
import animationData from '@/shared/ui/lotties/spinner.json'

const lottieOptions = {
  loop: true,
  autoplay: true,
  animationData,
}

type ImageGalleryProp = {
  id: string
  thumb: string
  full: string
  handleSelectImage: (selectImageUrl: string) => Promise<void>
}

const ItemImageGallery = ({ handleSelectImage, id, thumb, full }: ImageGalleryProp) => {
  const [loading, setLoading] = useState(false)

  const handleClick = async (url: string) => {
    setLoading(true)
    await handleSelectImage(url)
    setLoading(false)
  }
  return (
    <li key={id} className={cn('group relative flex items-center justify-center overflow-hidden')}>
      <button
        className="h-full w-full"
        onClick={() => {
          void handleClick(full)
        }}
      >
        {loading ? (
          <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center rounded-2xl bg-gray-400 bg-opacity-35">
            <Lottie
              options={lottieOptions}
              width={140}
              height={140}
              isClickToPauseDisabled={true}
            />
          </div>
        ) : null}

        <img src={thumb} alt={id} className="h-full w-full rounded-2xl object-contain" />
      </button>
    </li>
  )
}

type UnsplashGalleryProps = {
  resolve: (args?: unknown) => void
  onClose: (this: void) => void
}

export const UnsplashGallery = ({ resolve, onClose }: UnsplashGalleryProps) => {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [images, setImages] = useState<SearchUnsplashImages2xx | undefined>(undefined)

  const { actions: assetActions } = useAssetContext()

  const debouncedSearch = useDebounce(search, 300)

  const handleUnsplashSelectImage = async (selectImageUrl: string) => {
    try {
      const response = await fetch(selectImageUrl)
      const blob = await response.blob()
      const file = new File([blob], 'image.jpeg', { type: blob.type })

      const uploadAsset = await assetActions.uploadUnsplashFile({
        file: file,
        folderId: undefined,
        maxFileSize: 10,
      })

      if (uploadAsset?.savedAsset) {
        resolve({
          src: uploadAsset?.savedAsset.path,
          alt: uploadAsset?.savedAsset.path,
        })
        onClose()
      }
    } catch (_error) {
      //
    }
  }

  function fetchData() {
    const imagesLength = images?.images?.length ?? 0
    const totalImages = images?.total ?? 0
    if (images && imagesLength < totalImages) {
      setPage(() => page + 1)
      void assetActions
        .listUnsplash({
          query: debouncedSearch,
          page: page + 1,
          perPage: 10,
        })
        .then(({ data }) => {
          setImages((prevImages) => ({
            images: [...(prevImages?.images || []), ...(data?.images ?? [])],
            total: data?.total || 0,
            pages: data?.pages || 0,
          }))
        })
    }
  }

  useEffect(() => {
    setPage(1)
    void assetActions
      .listUnsplash({
        query: debouncedSearch,
        page: 1,
        perPage: 10,
      })
      .then(({ data }) => {
        setImages(data)
      })
  }, [assetActions, debouncedSearch])

  return (
    <>
      <div className="mb-8">
        <InputSearch
          placeholder="Buscar no Unsplash"
          leftLoupe
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {!images || images?.images?.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-8">
          <UnsplashIcon width={32} height={32} fill="#000000" />
          <h3 className="font-manrope font-semibold text-2xl leading-[26.4px]">Unsplash</h3>

          <p className="max-w-[294px] text-center font-manrope font-medium text-sm leading-[16.8px]">
            Tente inserir um termo de pesquisa para encontrar uma imagem.
          </p>

          <p className="max-w-[294px] text-center font-manrope font-medium text-sm leading-[16.8px]">
            Depois de encontrar, clique nela para adicioná-la à sua biblioteca de imagens.
          </p>
        </div>
      ) : (
        <InfiniteScroll
          dataLength={images?.images?.length ?? 0}
          next={fetchData}
          scrollableTarget="galleryScroll"
          hasMore={(images?.total || 0) > (images?.images?.length || 0)}
          loader={
            <div className="pointer-events-none inset-0 z-50 flex flex-col items-center justify-center rounded-2xl">
              <Lottie
                options={lottieOptions}
                width={400}
                height={400}
                isClickToPauseDisabled={true}
              />
            </div>
          }
        >
          <ResponsiveMasonry
            columnsCountBreakPoints={{
              350: 1,
              750: 2,
              900: 3,
              1000: 4,
            }}
          >
            <Masonry gutter="32px">
              {images?.images?.map((image) => {
                const { id, thumb, full } = image
                return (
                  <ItemImageGallery
                    key={id}
                    id={id}
                    thumb={thumb}
                    full={full}
                    handleSelectImage={handleUnsplashSelectImage}
                  />
                )
              })}
            </Masonry>
          </ResponsiveMasonry>
        </InfiniteScroll>
      )}
    </>
  )
}
