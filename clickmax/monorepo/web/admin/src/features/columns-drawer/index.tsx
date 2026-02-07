// features/lib/columns-drawer.tsx

import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useRef, useState } from 'react'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import Checkbox from '@/shared/ui/checkbox'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'

export const ColumnsDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const sheetContentRef = useRef<HTMLDivElement | null>(null)
  const {
    actions,
    snapshot: { visibleColumns },
  } = useModeration()

  const [selectedColumns, setSelectedColumns] = useState(visibleColumns)

  const columnDisplayNames: Record<string, string> = {
    Nome: 'Nome',
    Telefone: 'Telefone',
    Faturamento: 'Faturamento',
    'Quantidade leads': 'Quantidade de leads',
    'Funis criados': 'Funis criados',
    Mensagens: 'Mensagens',
    'Números de acessos': 'Números de acessos',
    Status: 'Status',
  }

  const columnOptions = Object.keys(columnDisplayNames)

  useEffect(() => {
    setSelectedColumns(visibleColumns)
  }, [visibleColumns])

  useEffect(() => {
    if (sheetContentRef.current) {
      sheetContentRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const handleCheckboxChange = (column: string, checked: boolean) => {
    if (checked) {
      setSelectedColumns((prev) => [...prev, column])
    } else {
      setSelectedColumns((prev) => prev.filter((col) => col !== column))
    }
  }

  const applyColumns = () => {
    if (selectedColumns.length === 0 || !selectedColumns.some((col) => col !== 'checkbox')) {
      alert('Selecione pelo menos uma coluna.')
      return
    }
    actions.updateVisibleColumns(selectedColumns as string[])
    close()
  }

  const clearColumns = () => {
    setSelectedColumns((prev) => prev.filter((col) => col === 'checkbox'))
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent
        ref={sheetContentRef}
        side="right"
        className="flex h-full w-[400px] flex-col items-start justify-between rounded-none bg-[#fff] p-6"
      >
        <div className="flex w-full flex-col gap-3">
          <SheetHeader className="w-full pb-6">
            <SheetTitle className="text-base text-black-base">Organizar colunas</SheetTitle>
          </SheetHeader>
          <div className="mb-6">
            <h3 className="mt-5 mb-2 font-semibold text-base">Selecionar colunas</h3>
            <div className="flex flex-col gap-4">
              {columnOptions.map((column, index) => (
                <Checkbox
                  key={index}
                  id={`column-${column}`}
                  label={columnDisplayNames[column]!}
                  checked={selectedColumns.includes(column)}
                  onCheckedChange={(value) =>
                    handleCheckboxChange(column, value === 'indeterminate' ? false : value)
                  }
                  className="mb-2"
                />
              ))}
            </div>
          </div>
        </div>

        <SheetFooter className="w-full self-center">
          <div className="flex w-full flex-col gap-3">
            <Button variant="solid" size="large" className="w-full" onClick={applyColumns}>
              Aplicar
            </Button>
            <Button
              size="large"
              className="w-full bg-transparent text-primary-700 hover:underline"
              onClick={clearColumns}
            >
              Limpar seleção
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
})
