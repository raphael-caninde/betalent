import { openSettingsModal } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { Settings } from '@/shared/ui/icons'

export function SettingsButton() {
  return (
    <button type="button" onClick={() => void openSettingsModal()}>
      <Settings />
    </button>
  )
}
