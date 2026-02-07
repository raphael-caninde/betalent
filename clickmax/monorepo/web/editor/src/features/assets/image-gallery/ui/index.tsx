import * as Ariakit from '@ariakit/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import * as Tabs from '@radix-ui/react-tabs'
import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import InfiniteScroll from 'react-infinite-scroll-component'
import Lottie from 'react-lottie'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { useAssetContext } from '@/entities/asset/model/context'
import type { AssetQueue } from '@/entities/asset/model/state'
import type { Asset } from '@/entities/asset/model/types'
import { AssetsQueue } from '@/entities/asset/ui/assets-queue'
import { useAssetFolderContext } from '@/entities/asset-folder/model/context'
import { Folders } from '@/entities/asset-folder/ui/folders'
import { IntegrationFolders } from '@/entities/asset-folder/ui/integration-folders'
import { usePageContext } from '@/entities/page/model/context'
import { cn } from '@/shared/lib/classnames'
import { thumbnailCloudflareLoader } from '@/shared/lib/thumbnail-clouflare'
import { Button } from '@/shared/ui/button'
import { ArrowLeft, CloudUpload, MoreOptions, PlusCircle, UnsplashIcon } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import animationData from '@/shared/ui/lotties/spinner.json'
import { ModalBase, ModalBody, ModalContainer, ModalHeader } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import { UnsplashGallery } from './unsplash'

export interface ImageGalleryData {
  src: string
  alt: string
}

const lottieOptions = {
  loop: true,
  autoplay: true,
  animationData,
}

const integrationFoldersId = ['unsplash']

const integrationFolders = [
  {
    icon: <UnsplashIcon width={16} height={16} />,
    id: 'unsplash',
    name: 'Unsplash',
    isGlobal: false,
  },
]

export const ImageGallery = NiceModal.create(() => {
  const { snapshot: pageSnapshot } = usePageContext()
  const { actions: assetActions, snapshot: assetSnapshot, state: assetState } = useAssetContext()
  const {
    snapshot: assetFolderSnapshot,
    actions: assetFolderActions,
    state: assetFolderState,
  } = useAssetFolderContext()

  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>(undefined)
  const [selectedTab, setSelectedTab] = useState<string>('folder')
  const [currentImage, setCurrentImage] = useState<Asset | null>(null)
  const [page, setPage] = useState(1)
  const [showQueue, setShowQueue] = useState(false)
  const [queueCollapsed, setQueueCollapsed] = useState(false)

  const images = assetSnapshot.list.data
  const imagesMeta = assetSnapshot.list.meta
  const folders = assetFolderSnapshot.list.data
  const queue = assetSnapshot.upload.queue

  const { visible, remove, resolve } = useModal()

  function invalidateFolders() {
    assetFolderState.list.shouldInvalidate = true
  }

  const handlers = {
    close(this: void) {
      remove()
    },

    async delete(this: void, image: Asset) {
      const { isSuccess } = await assetActions.delete(image.id)

      if (!isSuccess) return

      invalidateFolders()
      setCurrentImage(null)
    },

    async save(this: void) {
      if (!currentImage) return

      const { isSuccess } = await assetActions.update(currentImage.id, currentImage)

      if (!isSuccess) return

      invalidateFolders()
      setCurrentImage(null)
    },

    selectFolder(this: void, id?: string) {
      setCurrentFolderId(id)
      setCurrentImage(null)
    },

    updateImage(this: void, payload: Partial<Asset>) {
      setCurrentImage(
        (current) =>
          ({
            id: payload.id || current?.id,
            name: payload.name || current?.name,
            path: payload.path || current?.path,
            type: payload.type || current?.type,
            alt: payload.alt || current?.alt,
            folderId: payload.folderId || current?.folderId,
          }) as Asset | null,
      )
    },
  }

  const onDrop = useCallback(
    (files: File[]) => {
      setShowQueue(true)
      setQueueCollapsed(false)
      void assetActions.uploadMultipleFiles({
        files,
        folderId: currentFolderId,
        projectId: pageSnapshot?.show?.data?.projectId || '',
        maxFileSize: 5,
      })
    },
    [assetActions, currentFolderId],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => void onDrop(acceptedFiles),
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/webp': [],
      'image/heic': [],
      'image/jfif': [],
      'image/avif': [],
      'image/svg+xml': [],
      'image/gif': [],
    },
  })

  function fetchData() {
    if (page < imagesMeta?.countPages) {
      setPage(() => page + 1)
    }
  }

  useEffect(() => {
    if (!integrationFoldersId.includes(currentFolderId || '')) {
      void assetActions.list({
        projectId: pageSnapshot?.show?.data?.projectId! || '',
        folderId: currentFolderId || undefined,
        type: ['image'],
        order: 'desc',
        page: page,
        perPage: 15,
      })
    }
  }, [assetActions, currentFolderId, page])

  useEffect(() => {
    if (currentFolderId) {
      setPage(1)
    }
  }, [currentFolderId])

  useEffect(() => {
    return () => {
      assetState.upload.clearQueue()
    }
  }, [assetState])

  return (
    <ModalBase open={visible} onClose={handlers.close} contentClassName="max-w-[1400px]">
      <ModalContainer className="relative">
        <ModalHeader title="Galeria de Imagem" />

        <ModalBody className="flex p-0">
          <Tabs.Root
            className="flex h-full w-full"
            value={selectedTab}
            onValueChange={(newTab) => {
              setSelectedTab(newTab)
            }}
          >
            <Tabs.List className="w-[40%] min-w-[200px] max-w-[272px] bg-gray-100 p-4">
              <button
                className="flex w-full items-center justify-between px-3 py-2 font-extrabold text-black-base text-xs"
                onClick={() => void NiceModal.show('create-folder')}
              >
                Nova pasta <PlusCircle className="stroke-gray-500" />
              </button>

              <Folders
                containerClassName="flex flex-col"
                folders={folders}
                currentFolderId={currentFolderId}
                onSelectFolder={handlers.selectFolder}
                onSettingsClick={({ id, name }) => {
                  assetFolderActions.setCurrentFolder(id, name)
                  void NiceModal.show('folder-settings')
                }}
              />

              <button className="flex w-full items-center justify-between px-3 py-2 font-extrabold text-black-base text-xs">
                Bibliotecas externas
              </button>

              <IntegrationFolders
                folders={integrationFolders}
                currentFolderId={currentFolderId}
                onSelectFolder={handlers.selectFolder}
              />
            </Tabs.List>

            <div
              id="galleryScroll"
              className="hide-scrollbar h-[643px] w-full overflow-y-auto px-6 py-8"
            >
              <Tabs.Content value="unsplash" className="w-full p-8">
                <UnsplashGallery resolve={resolve} onClose={handlers.close} />
              </Tabs.Content>

              <Tabs.Content value="folder" className="w-full p-8">
                {currentImage ? (
                  <>
                    <button
                      className="mb-8 flex items-center gap-4 font-extrabold text-black-base text-xs"
                      onClick={() => setCurrentImage(null)}
                    >
                      <ArrowLeft className="stroke-black-base" /> Editar imagem
                    </button>

                    <div className="flex gap-6">
                      <img src={currentImage.path} className="max-h-[540px] w-1/2 max-w-[512px]" />

                      <div className="w-full">
                        <div className="mt-8 flex flex-col gap-4">
                          <label htmlFor="image-name" className="font-semibold text-[#000] text-xs">
                            Nome da imagem
                          </label>
                          <Input
                            id="image-name"
                            value={currentImage.name}
                            onChange={(event) =>
                              handlers.updateImage({
                                name: event.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="mt-6 flex flex-col gap-4">
                          <label htmlFor="alt-text" className="font-semibold text-[#000] text-xs">
                            Alt text
                          </label>
                          <Input
                            id="alt-text"
                            value={currentImage.alt}
                            onChange={(event) =>
                              handlers.updateImage({
                                alt: event.target.value,
                              })
                            }
                          />

                          <p className="font-semibold text-gray-600 text-xs">
                            Escreva uma breve descrição desta imagem para ajudar na acessibilidade
                            para clientes com deficiência visual, clientes com Internet lenta e
                            melhorar a otimização do mecanismo de pesquisa
                          </p>
                        </div>

                        <div className="mt-6 flex flex-col gap-4">
                          <p className="font-semibold text-[#000] text-xs">Pasta</p>
                          <Select
                            value={currentImage?.folderId}
                            placeholder="Selecionar pasta"
                            options={folders.map(({ id, name }) => ({
                              label: name,
                              value: id,
                            }))}
                            onValueChange={(value) => handlers.updateImage({ folderId: value })}
                          />
                        </div>

                        <div className="mt-8 flex gap-4">
                          <Button
                            color="red"
                            variant="outline"
                            onClick={() => void handlers.delete(currentImage)}
                          >
                            Excluir
                          </Button>
                          <Button
                            color="black"
                            variant="outline"
                            onClick={() => void handlers.save()}
                          >
                            Salvar alterações
                          </Button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mb-6">
                      <p className="font-semibold text-black-base text-xs tracking-tighter">
                        Selecionar Imagem
                      </p>
                      <p className="mt-5 font-medium text-gray-500 text-xs">
                        Ao carregar uma imagem, ela deve ter o tamanho máximo de 5 MB permitido.
                      </p>
                    </div>
                    <InfiniteScroll
                      dataLength={images?.length}
                      next={fetchData}
                      scrollableTarget="galleryScroll"
                      hasMore={imagesMeta.countItens > images?.length}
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
                          <li
                            className={cn(
                              'flex h-[141px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-gray-300 border-dashed p-4 transition-colors',
                              { 'border-primary-500': isDragActive },
                            )}
                            {...getRootProps()}
                          >
                            <CloudUpload
                              className={cn('transition-colors', {
                                'stroke-primary-500': isDragActive,
                              })}
                            />
                            <input className="sr-only" {...getInputProps()} />
                            <p
                              className={cn(
                                'text-center font-semibold text-gray-500 text-xs tracking-tighter transition-colors',
                                { 'text-primary-500': isDragActive },
                              )}
                            >
                              {isDragActive
                                ? 'Solte a imagem aqui'
                                : '	Selecione ou arraste a imagem aqui'}
                            </p>
                          </li>

                          {images.map((image) => {
                            const { id, name, path } = image
                            return (
                              <li
                                key={id}
                                className={cn(
                                  'group relative flex min-h-[100px] items-center justify-center overflow-hidden',
                                )}
                              >
                                <Ariakit.PopoverProvider>
                                  <Ariakit.PopoverDisclosure className="absolute top-2 right-2 hidden h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white group-hover:flex">
                                    <MoreOptions />
                                  </Ariakit.PopoverDisclosure>

                                  <Ariakit.Popover
                                    className="w-[126px] rounded-lg border border-gray-200 bg-white py-1"
                                    gutter={5}
                                  >
                                    <button
                                      className="w-full pl-4 text-start font-bold text-gray-600 text-xs"
                                      onClick={() => setCurrentImage(image)}
                                    >
                                      Editar
                                    </button>
                                    <button
                                      className="w-full pl-4 text-start font-bold text-gray-600 text-xs"
                                      onClick={() => void handlers.delete(image)}
                                    >
                                      Deletar
                                    </button>
                                  </Ariakit.Popover>
                                </Ariakit.PopoverProvider>

                                <button
                                  className="h-full w-full"
                                  onClick={() => {
                                    resolve({
                                      src: image.path,
                                      alt: image.alt,
                                    })
                                    handlers.close()
                                  }}
                                >
                                  <img
                                    src={thumbnailCloudflareLoader({
                                      src: path,
                                      width: 200,
                                      quality: 50,
                                    })}
                                    alt={name}
                                    className="h-full w-full rounded-2xl object-contain"
                                  />
                                </button>
                              </li>
                            )
                          })}
                        </Masonry>
                      </ResponsiveMasonry>
                    </InfiniteScroll>
                  </>
                )}
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </ModalBody>

        <AssetsQueue
          queue={queue as unknown as Readonly<Readonly<Array<AssetQueue>>>}
          show={showQueue}
          isCollapsed={queueCollapsed}
          onShowChange={setShowQueue}
          onCollapseChange={() => setQueueCollapsed((current) => !current)}
          onCancel={(asset) => {
            asset.cancelTokenSource.cancel()
            assetState.upload.setAssetError(asset.id, 'Arquivo cancelado')
          }}
          onRemove={(asset) => {
            assetState.upload.removeAsset(asset.id)
          }}
        />
      </ModalContainer>
    </ModalBase>
  )
})
