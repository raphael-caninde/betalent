import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect } from 'react'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import Checkbox from '@/shared/ui/checkbox'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
export interface ProjectsFilterDrawerProps {
  showProjectStatus?: boolean
  isRefused?: boolean
}
export const ProjectsFilterDrawer = NiceModal.create(
  ({ showProjectStatus, isRefused }: ProjectsFilterDrawerProps) => {
    const { visible, close } = useSheet()

    const {
      actions: { updateProjectFilters },
      snapshot: { projectFilters },
    } = useModeration()

    const handleCheckboxChange = (id: string, value: boolean | string) => {
      updateProjectFilters({
        [id]: value,
        ...(id === 'approved' && value ? { pending: false } : {}),
        ...(id === 'pending' && value ? { approved: false } : {}),
        ...(id === 'blocked' && value ? { refused: false } : {}),
        ...(id === 'refused' && value ? { blocked: false } : {}),
      })
    }

    useEffect(() => {
      if (!projectFilters.approved && !projectFilters.pending) {
        updateProjectFilters({
          approved: true,
          pending: true,
        })
      }
      if (isRefused && !projectFilters.blocked && !projectFilters.refused) {
        updateProjectFilters({
          blocked: true,
          refused: true,
        })
      }
    }, [
      isRefused,
      projectFilters.approved,
      projectFilters.blocked,
      projectFilters.pending,
      projectFilters.refused,
      updateProjectFilters,
    ])

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent
          className="flex h-full w-[472px] flex-col items-start justify-start rounded-none bg-[#fff]"
          side="right"
        >
          <SheetHeader>
            <SheetTitle>Filtrar</SheetTitle>
          </SheetHeader>
          {showProjectStatus && (
            <div className="mt-5 flex w-full flex-col gap-4 border-gray-200 border-y py-6">
              <p>Filtrar por projeto</p>
              {!isRefused ? (
                <div className="flex flex-col gap-4">
                  <Checkbox
                    label="Aprovado"
                    id="approved"
                    checked={projectFilters.approved && !projectFilters.pending}
                    onCheckedChange={(value) => handleCheckboxChange('approved', value)}
                  />
                  <Checkbox
                    label="Pendente de aprovação"
                    id="pending"
                    checked={projectFilters.pending && !projectFilters.approved}
                    onCheckedChange={(value) => handleCheckboxChange('pending', value)}
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <Checkbox
                    label="Bloqueado"
                    id="blocked"
                    checked={projectFilters.blocked && !projectFilters.refused}
                    onCheckedChange={(value) => handleCheckboxChange('blocked', value)}
                  />
                  <Checkbox
                    label="Recusado"
                    id="refused"
                    checked={projectFilters.refused && !projectFilters.blocked}
                    onCheckedChange={(value) => handleCheckboxChange('refused', value)}
                  />
                </div>
              )}
            </div>
          )}
          <Button className="mt-auto w-full min-w-[248px] self-center" onClick={close}>
            Aplicar
          </Button>
        </SheetContent>
      </Sheet>
    )
  },
)
