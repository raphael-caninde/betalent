import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { AxiosError } from 'axios'
import { useRef, useState } from 'react'
import { adminRepository } from '@/shared/api/admin-repository'
import { cn } from '@/shared/lib/classnames'
import { formatFileSize } from '@/shared/lib/format-file-size'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import FileDrop from '@/shared/ui/file-drop'
import { CloudUpload } from '@/shared/ui/icons'
import { CreateUserAndPlanSchema, downloadCsvFile, readCsvFile } from './utils'

export const ImportCSVModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const isPending = false

  const [usersCsv, setUsersCsv] = useState<
    | {
        blob: Blob
        file: File
        name: string
        fileSize: string | number
        tagIds?: string[]
      }
    | undefined
  >()

  const onSubmit = async () => {
    const outputPreview = document.getElementById('output-preview')

    if (!usersCsv || !outputPreview) return
    outputPreview.innerHTML = ''

    const output = [] as {
      Linha: string
      Email: string
      acao: 'Ja tem cadastro' | 'Cadastro criado' | 'Erro de network' | 'Erro de formatação'
      mensagemDeErro: string
    }[]

    const jsonData = await readCsvFile(usersCsv.file)

    for (let row = 0; row < jsonData.length; row++) {
      const rowData = jsonData[row]

      const parsedData = CreateUserAndPlanSchema.safeParse(rowData)
      if (!parsedData.success) {
        output.push({
          Linha: (row + 1).toString(),
          Email: rowData?.Email || 'Email não informado',
          acao: 'Erro de formatação',
          mensagemDeErro: 'Erro de formatação',
        })

        continue
      }

      const data = parsedData.data
      try {
        const { data: clients } = await adminRepository.getClients({ searchTerm: data.Email })
        const exists = clients.length > 0

        if (exists) {
          output.push({
            Linha: (row + 1).toString(),
            Email: data.Email,
            acao: 'Ja tem cadastro',
            mensagemDeErro: 'Usuário já existente na base de dados',
          })

          continue
        }
        const [firstName, ...lastName] = data.Nome.split(' ')

        await adminRepository.createUser({
          email: parsedData.data.Email,
          firstName: firstName || ' - ',
          lastName: lastName?.join(' ') || ' - ',
          plan: parsedData.data['Codigo Oferta'],
        })

        await adminRepository.createUser({
          email: parsedData.data.Email,
          firstName: firstName || ' - ',
          lastName: lastName?.join(' ') || ' - ',
          plan: '0', /// código da oferta Legacy para ativar o usuário.,
        })

        output.push({
          Linha: (row + 1).toString(),
          Email: data.Email,
          acao: 'Cadastro criado',
          mensagemDeErro: 'Cadastro criado',
        })
      } catch (error) {
        let message: string | undefined
        if (error instanceof AxiosError) {
          message = error.response?.data.message
        } else if (error instanceof Error) {
          message = error.message
        } else {
          try {
            message = JSON.stringify(error)
          } catch {
            console.error(error)
            message = 'Erro de network'
          }
        }

        output.push({
          Linha: (row + 1).toString(),
          Email: data.Email,
          acao: 'Erro de network',
          mensagemDeErro: message || 'Erro de network',
        })
      } finally {
        outputPreview.innerHTML = `
          <div>Sucesso: ${output.filter((item) => item.acao === 'Cadastro criado').length}</div>
          <div>Erro de formatação: ${output.filter((item) => item.acao === 'Erro de formatação').length}</div>
          <div>Erro de network: ${output.filter((item) => item.acao === 'Erro de network').length}</div>
          <div>Ja tem cadastro: ${output.filter((item) => item.acao === 'Ja tem cadastro').length}</div>
        `
      }
    }

    downloadCsvFile(output, `output_${new Date().toISOString()}`)
  }

  const handleChangeFile = async (files: File[]) => {
    const file = files[0]
    if (!file) return

    const fileBlob = new Blob([file], { type: file.type })
    setUsersCsv({
      blob: fileBlob,
      file,
      name: file.name,
      fileSize: formatFileSize(file.size),
    })
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => close()} />
        <Modal.Content className="flex w-full min-w-[640px] max-w-[640px] flex-col items-start gap-6 sm:max-w-[490px]">
          <div className="flex w-full flex-col">
            <div className="mb-6 flex w-full justify-between">
              <Modal.Title className="font-bold text-[32px]">Importar CSV</Modal.Title>
              <button type="button" onClick={close}>
                <Icons.Close width={10} height={10} className="stroke-gray-500" />
              </button>
            </div>
            <div className="h-[1px] w-full bg-[#edefef]" />
          </div>
          <div className="flex w-full">
            <div className="w-full">
              <FileDrop
                fileDropConfig={{
                  onDrop: handleChangeFile,
                  accept: {
                    'text/csv': ['.csv'],
                    'application/vnd.ms-excel': ['.csv'],
                  },
                }}
                inputRef={fileInputRef}
                className={cn(
                  'flex h-[192px] min-h-[192px] w-full min-w-[512px] items-center justify-center rounded-2xl border border-[#00000014] border-dashed px-14 py-8',
                  usersCsv && '!w-full flex items-start justify-start border-solid p-6',
                )}
              >
                {isPending ? (
                  <p className="font-semibold text-primary-800 text-sm">Carregando</p>
                ) : usersCsv ? (
                  <div className="flex w-full min-w-[524px] flex-col">
                    <div className="flex w-full items-center justify-between gap-2 border border-[#0000000A] p-3">
                      <span className="text-[#989EA4] text-sm">{usersCsv.file.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#0000000A] px-2 py-1 text-[#989EA4] text-xs">
                          CSV
                        </span>
                        <span className="rounded bg-[#0000000A] px-2 py-1 text-[#989EA4] text-xs">
                          {usersCsv.fileSize}
                        </span>
                      </div>
                    </div>
                    <div className="flex w-full items-center justify-center gap-3 pt-2 text-center">
                      <button
                        type="button"
                        className="p-[8.5px] font-semibold text-sky-500 text-xs"
                        onClick={() => {
                          setUsersCsv(undefined)
                          fileInputRef.current?.click()
                        }}
                      >
                        trocar
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-2 p-[8.5px] font-semibold text-[#FF0052] text-xs"
                        onClick={(e) => {
                          e.stopPropagation()
                          setUsersCsv(undefined)
                        }}
                      >
                        Remover
                        <Icons.Delete
                          width={12}
                          height={12}
                          className="pointer-events-none stroke-[#FF0052]"
                        />
                      </button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="large"
                    className="flex items-center gap-2 bg-[#FAFAFA] shadow-button-shadow"
                  >
                    <CloudUpload stroke="#1F2123" width={16} height={16} />
                    <p className="font-medium text-sm">Drop</p>
                  </Button>
                )}
              </FileDrop>
            </div>
          </div>
          <div className="flex w-full justify-between">
            <div id="output-preview" />
            <Button
              type="button"
              size="small"
              onClick={() => onSubmit()}
              // isLoading={}
              className="px-[30.5px]"
            >
              Importar
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
