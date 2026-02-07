import * as Ariakit from '@ariakit/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import * as Checkbox from '@radix-ui/react-checkbox'
import * as RadioGroup from '@radix-ui/react-radio-group'
import * as Tabs from '@radix-ui/react-tabs'
import React, { useCallback, useEffect, useState } from 'react'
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
import { usePageContext } from '@/entities/page/model/context'
import { cn } from '@/shared/lib/classnames'
import { thumbnailCloudflareLoader } from '@/shared/lib/thumbnail-clouflare'
import { Button } from '@/shared/ui/button'
import {
  ArrowLeft,
  AudioFile,
  CheckboxMark,
  ChevronDown,
  CloudUpload,
  CompactedFile,
  DoubleArrows,
  EditPencil,
  FileIcon,
  HtmlFile,
  ImageFile,
  MoreOptions,
  PlusCircle,
  Trash,
  VideoFile,
} from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'

import { InputSearch } from '@/shared/ui/input-search'
import animationData from '@/shared/ui/lotties/spinner.json'
import { ModalBase, ModalBody, ModalContainer, ModalHeader } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'

export interface FileGalleryData {
  src: string
  alt: string
  type: string
  name: string
}

const lottieOptions = {
  loop: true,
  autoplay: true,
  animationData,
}

const metaTypes = ['video', 'file', 'audio', 'image', 'code', 'zip'] as const
const translations: Record<(typeof metaTypes)[number], string> = {
  video: 'Vídeo',
  file: 'Arquivo',
  audio: 'Áudio',
  image: 'Imagem',
  code: 'Código',
  zip: 'Compactado',
}

export const AssetsGallery = NiceModal.create(() => {
  const { actions: assetActions, snapshot: assetSnapshot, state: assetState } = useAssetContext()
  const {
    snapshot: assetFolderSnapshot,
    actions: assetFolderActions,
    state: assetFolderState,
  } = useAssetFolderContext()
  const { snapshot: pageSnapshot } = usePageContext()

  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>(undefined)
  const [selectedTab, setSelectedTab] = useState<string>('folder')
  const [searchText, setSearchText] = useState<string>()
  const [order, setOrder] = useState<'asc' | 'desc'>('asc')
  const [currentImage, setCurrentImage] = useState<Asset | null>(null)
  const [showQueue, setShowQueue] = useState(false)
  const [queueCollapsed, setQueueCollapsed] = useState(false)
  const [page, setPage] = useState(1)

  const [type, setType] = useState<string[]>([...metaTypes])

  const assets = assetSnapshot.list.data
  const assetsMeta = assetSnapshot.list.meta

  const countAllAsset = assetSnapshot.getAssetFilters.data
  const folders = assetFolderSnapshot.list.data
  const queue = assetSnapshot.upload.queue

  const { visible, remove, resolve } = useModal()

  function invalidateFolders() {
    assetFolderState.list.shouldInvalidate = true
  }

  function invalidateFilters() {
    assetState.getAssetFilters.shouldInvalidate = true
  }

  const handlers = {
    close(this: void) {
      remove()
    },

    async delete(this: void, image: Asset) {
      const { isSuccess } = await assetActions.delete(image.id)

      if (!isSuccess) return

      invalidateFolders()
      invalidateFilters()
      setCurrentImage(null)
    },

    async save(this: void) {
      if (!currentImage) return

      const { isSuccess } = await assetActions.update(currentImage.id, {
        alt: currentImage.alt || '',
        name: currentImage.name,
        folderId: currentImage.folderId || undefined,
      })

      if (!isSuccess) return

      invalidateFolders()
      invalidateFilters()
      setCurrentImage(null)
    },

    selectFolder(this: void, id?: string) {
      setCurrentFolderId(id)
      setPage(1)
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
        maxFileSize: 5,
        projectId: pageSnapshot.show.data!.projectId,
      })
    },
    [assetActions, currentFolderId, pageSnapshot.show.data],
  )

  function fetchData() {
    if (page < assetsMeta?.countPages) {
      setPage(() => page + 1)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => void onDrop(acceptedFiles),
  })

  useEffect(() => {
    if (pageSnapshot?.show?.data?.projectId) {
      const projectId = pageSnapshot.show.data.projectId
      const isProjectFolder = folders.some(
        (folder) => folder.id === currentFolderId && !folder.isGlobal,
      )
      void assetActions.list({
        folderId: currentFolderId || undefined,
        searchText,
        order,
        type,
        page,
        ...((isProjectFolder || !currentFolderId) && { projectId }),
      })
    }
  }, [
    assetActions,
    searchText,
    order,
    type,
    currentFolderId,
    pageSnapshot?.show?.data?.projectId,
    folders,
    page,
  ])

  useEffect(() => {
    if (pageSnapshot?.show?.data?.projectId) {
      void assetActions.getAssetFilters(pageSnapshot.show.data.projectId)
    }
  }, [pageSnapshot?.show?.data?.projectId, assetActions, assets, folders])

  useEffect(() => {
    return () => {
      assetState.upload.clearQueue()
    }
  }, [assetState])

  const typeIcons: Record<string, JSX.Element> = {
    video: <VideoFile />,
    file: <FileIcon />,
    audio: <AudioFile />,
    image: <ImageFile />,
    code: <HtmlFile />,
    zip: <CompactedFile />,
  }

  return (
    <ModalBase open={visible} onClose={handlers.close} contentClassName="max-w-[1400px]">
      <ModalContainer className="relative">
        <ModalHeader title="Arquivos do projeto" />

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
                name="Todos os arquivos"
                currentFolderId={currentFolderId}
                onSelectFolder={(folderId) => {
                  setSearchText('')
                  setOrder('asc')
                  setType([...metaTypes])
                  handlers.selectFolder(folderId)
                }}
                onSettingsClick={({ id, name }) => {
                  assetFolderActions.setCurrentFolder(id, name)
                  void NiceModal.show('folder-settings')
                }}
              />
            </Tabs.List>

            <div
              id="galleryScroll"
              className="hide-scrollbar h-[643px] w-full overflow-y-auto px-6 py-8"
            >
              <Tabs.Content value="folder" className="w-full">
                {currentImage ? (
                  <>
                    <button
                      className="mb-8 flex items-center gap-4 font-extrabold text-black-base text-xs"
                      onClick={() => setCurrentImage(null)}
                    >
                      <ArrowLeft className="stroke-black-base" /> Editar Arquivo
                    </button>

                    <div className="flex gap-6">
                      {currentImage.type !== 'image' ? (
                        <div className="flex max-h-[348px] w-1/2 max-w-[304px] items-center justify-center rounded-2xl bg-gray-100">
                          {React.cloneElement(typeIcons[currentImage.type]!, {
                            width: 112,
                            height: 112,
                          })}
                        </div>
                      ) : (
                        <img
                          src={currentImage.path}
                          className="max-h-[348px] w-1/2 max-w-[304px] rounded-2xl object-cover"
                        />
                      )}

                      <div className="w-full">
                        <div className="mt-8 flex flex-col gap-4">
                          <label htmlFor="image-name" className="font-semibold text-[#000] text-xs">
                            Nome do Arquivo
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

                        <div className="mt-8 flex flex-col gap-4">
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
                            Escreva uma breve descrição deste arquivo para ajudar na acessibilidade
                            para clientes com deficiência visual, clientes com Internet lenta e
                            melhorar a otimização do mecanismo de pesquisa
                          </p>
                        </div>

                        <div className="mt-6 flex flex-col gap-4">
                          <p className="font-semibold text-[#000] text-xs">Pasta</p>
                          <Select
                            value={currentFolderId}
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
                      <div className="flex items-center gap-x-4">
                        <Ariakit.PopoverProvider>
                          <Ariakit.PopoverDisclosure className="flex w-full max-w-[217px] items-center justify-between overflow-hidden overflow-y-auto rounded-[32px] border border-gray-200 bg-white px-4 py-[7.5px]">
                            <p className="font-semibold text-black-base text-xs leading-[18.2px]">
                              Todos os arquivos
                            </p>
                            <ChevronDown className="h-6 w-6 stroke-gray-900" />
                          </Ariakit.PopoverDisclosure>

                          <Ariakit.Popover
                            className="z-10 w-[226px] rounded-2xl border border-gray-200 bg-white py-1"
                            gutter={5}
                          >
                            {metaTypes.map((typeItem, index) => (
                              <div
                                className="flex h-[41px] items-center gap-x-6 rounded-2xl px-5"
                                key={`c${index}`}
                              >
                                <Checkbox.Root
                                  className='flex size-[20px] items-center justify-center rounded border border-gray-700 bg-white outline-none data-[state="checked"]:bg-primary-800'
                                  id={`c${index}`}
                                  checked={type.includes(typeItem)}
                                  onCheckedChange={(checked) => {
                                    setType((prev) =>
                                      checked
                                        ? [...prev, typeItem]
                                        : prev.filter((item) => item !== typeItem),
                                    )
                                  }}
                                >
                                  <Checkbox.Indicator>
                                    <CheckboxMark width={20} height={20} />
                                  </Checkbox.Indicator>
                                </Checkbox.Root>
                                <label className="text-black-base text-sm" htmlFor={`c${index}`}>
                                  {translations[typeItem]}
                                </label>
                                <div className="ml-auto flex items-center justify-center rounded-md border border-gray-300 px-[6px] py-[2px] text-gray-700 text-xs leading-[150%]">
                                  {currentFolderId
                                    ? (countAllAsset.folders.find(
                                        (folder) => folder.id === currentFolderId,
                                      )?.[typeItem] ?? 0)
                                    : countAllAsset.project[typeItem]}
                                </div>
                              </div>
                            ))}
                          </Ariakit.Popover>
                        </Ariakit.PopoverProvider>
                        <div className="mx-4 h-10 w-[2px] bg-gray-300" />
                        <InputSearch
                          containerClassName="flex max-h-[40px]"
                          className="rounded-[32px]"
                          loupeClassName="top-2 stroke-black-base"
                          leftLoupe
                          id="search-text"
                          value={searchText}
                          onChange={(event) => setSearchText(event.target.value)}
                        />
                        <Ariakit.PopoverProvider>
                          <Ariakit.PopoverDisclosure className="flex w-full max-w-[126px] items-center gap-x-2 overflow-hidden overflow-y-auto rounded-[32px] border border-gray-200 bg-white px-[14px] py-[7.5px]">
                            <DoubleArrows />
                            <p className="font-semibold text-black-base text-xs leading-[18.2px]">
                              Ordenar
                            </p>
                            <ChevronDown className="ml-auto h-6 w-6 stroke-gray-900" />
                          </Ariakit.PopoverDisclosure>

                          <Ariakit.Popover
                            className="z-10 w-[226px] rounded-2xl border border-gray-200 bg-white py-1"
                            gutter={5}
                          >
                            <RadioGroup.Root
                              value={order}
                              onValueChange={(value) => setOrder(value as 'asc' | 'desc')}
                            >
                              <div className="flex h-[41px] items-center gap-x-6 rounded-2xl px-5">
                                <RadioGroup.Item
                                  className='flex h-[20px] w-full max-w-[20px] items-center justify-center gap-3 rounded-2xl border border-gray-500 data-[state="checked"]:border-primary-800 data-[state="checked"]:bg-gray-100'
                                  value="RECENT"
                                  id="RECENT"
                                >
                                  <RadioGroup.Indicator className="h-3 w-3 rounded-full bg-primary-800" />
                                </RadioGroup.Item>
                                <label className="text-black-base text-sm">Recente</label>
                              </div>
                              <div className="flex h-[41px] items-center gap-x-6 rounded-2xl px-5">
                                <RadioGroup.Item
                                  className='flex h-[20px] w-full max-w-[20px] items-center justify-center gap-3 rounded-2xl border border-gray-500 data-[state="checked"]:border-primary-800 data-[state="checked"]:bg-gray-100'
                                  value="ASC"
                                  id="ASC"
                                >
                                  <RadioGroup.Indicator className="h-3 w-3 rounded-full bg-primary-800" />
                                </RadioGroup.Item>
                                <label className="text-black-base text-sm">Nome: A-Z</label>
                              </div>
                              <div className="flex h-[41px] items-center gap-x-6 rounded-2xl px-5">
                                <RadioGroup.Item
                                  className='flex h-[20px] w-full max-w-[20px] items-center justify-center gap-3 rounded-2xl border border-gray-500 data-[state="checked"]:border-primary-800 data-[state="checked"]:bg-gray-100'
                                  value="DESC"
                                  id="DESC"
                                >
                                  <RadioGroup.Indicator className="h-3 w-3 rounded-full bg-primary-800" />
                                </RadioGroup.Item>
                                <label className="text-black-base text-sm">Nome: Z-A</label>
                              </div>
                            </RadioGroup.Root>
                          </Ariakit.Popover>
                        </Ariakit.PopoverProvider>
                      </div>
                      <p className="my-8 font-semibold text-gray-600 text-xs tracking-tighter">
                        Ao carregar um arquivo, ela deve ter o tamanho máximo de 5 MB permitido.
                      </p>
                    </div>
                    <InfiniteScroll
                      dataLength={assets?.length}
                      next={fetchData}
                      scrollableTarget="galleryScroll"
                      hasMore={assetsMeta.countItens > assets?.length}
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
                              'flex h-[256px] w-[217px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-gray-300 border-dashed transition-colors hover:border-4 hover:border-gray-300 hover:border-solid hover:pt-2 hover:pb-2',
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
                                'flex max-w-[126px] text-center font-semibold text-gray-500 text-xs tracking-tighter transition-colors',
                                { 'text-primary-500': isDragActive },
                              )}
                            >
                              {isDragActive
                                ? 'Solte a imagem aqui'
                                : '	Selecione ou arraste a imagem aqui'}
                            </p>
                          </li>

                          {assets.map((image) => {
                            const { id, name, path } = image
                            return (
                              <li
                                key={id}
                                className={cn(
                                  'group relative flex h-[256px] w-[217px] flex-col overflow-hidden rounded-2xl',
                                )}
                              >
                                <Ariakit.PopoverProvider>
                                  <Ariakit.PopoverDisclosure className="group absolute top-[26px] right-5 hidden h-6 w-6 items-center justify-center rounded-full bg-white group-hover:flex">
                                    <MoreOptions />
                                  </Ariakit.PopoverDisclosure>

                                  <Ariakit.Popover
                                    className="w-[186px] rounded-lg border border-gray-200 bg-white py-1"
                                    gutter={5}
                                  >
                                    <button
                                      className="flex h-[41px] w-full items-center gap-x-6 rounded-2xl px-5 pl-4 text-black-base text-sm"
                                      onClick={() => setCurrentImage(image)}
                                    >
                                      <EditPencil width={20} height={20} stroke="#363940" />
                                      Editar
                                    </button>
                                    <button
                                      className="flex h-[41px] w-full items-center gap-x-6 rounded-2xl px-5 pl-4 text-black-base text-sm"
                                      onClick={() => void handlers.delete(image)}
                                    >
                                      <Trash width={20} height={20} className="stroke-black-base" />
                                      Excluir
                                    </button>
                                  </Ariakit.Popover>
                                </Ariakit.PopoverProvider>

                                <button
                                  className="flex h-[256px] w-[217px] flex-col items-center justify-center gap-6 rounded-2xl bg-white px-6 pt-6 pb-3 hover:border-4 hover:border-gray-200 hover:border-solid hover:px-5 hover:pt-5 hover:pb-2 group-hover:border-4 group-hover:border-gray-200 group-hover:border-solid group-hover:px-5 group-hover:pt-5 group-hover:pb-2"
                                  onClick={() => {
                                    resolve({
                                      src: image.path,
                                      alt: image.alt,
                                      type: image.type,
                                      name: image.name,
                                    })
                                    handlers.close()
                                  }}
                                >
                                  <div className="flex w-full items-center gap-4 text-center">
                                    <div>{typeIcons[image.type]}</div>
                                    <p className="w-full max-w-[106px] truncate font-semibold text-lg">
                                      {image.name}
                                    </p>
                                  </div>
                                  {image.type !== 'image' ? (
                                    <div className="flex h-[172px] w-full max-w-[172px] items-center justify-center rounded-2xl bg-gray-100">
                                      {React.cloneElement(typeIcons[image.type]!, {
                                        width: 56,
                                        height: 56,
                                      })}
                                    </div>
                                  ) : (
                                    <img
                                      src={thumbnailCloudflareLoader({
                                        src: path,
                                        width: 172,
                                        quality: 50,
                                      })}
                                      alt={name}
                                      className="h-[172px] max-w-[172px] rounded-2xl object-cover"
                                    />
                                  )}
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
