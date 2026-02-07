import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import { type ComponentType, useCallback, useState } from 'react'
import type { FlowMode } from '@/entities/workflow/lib/workflow-helpers'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { DotsIcon } from '@/shared/ui/icons'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import { CloneFlowButton } from '@/widgets/header/actions/clone-flow-button'
import { ActivateFlowMenuButton } from '@/widgets/header/actions/menu/activate-flow-menu-button'
import { ArchiveFlowMenuButton } from '@/widgets/header/actions/menu/archive-flow-menu-button'
import { CloseFlowMenuButton } from '@/widgets/header/actions/menu/close-flow-menu-button'
import { SaveFlowButton } from '@/widgets/header/actions/save-flow-button'
import { SavePublishFlowButtons } from '@/widgets/header/actions/save-publish-flow-buttons'
import { SettingsButton } from '@/widgets/header/actions/settings-button'

export interface FlowActionsProps {
  flow: FlowsWithStepsSchema
}

export interface FlowMenuActionsProps extends FlowActionsProps {
  onClose(): void
}

interface ActionItem<Props extends FlowActionsProps = FlowActionsProps> {
  id: string
  action: ComponentType<Props>
}

interface ActionsModel {
  main?: ActionItem[]
  menu?: ActionItem<FlowMenuActionsProps>[]
}

const actionsMap: Record<FlowMode, ActionsModel> = {
  active: {
    main: [{ id: 'active-clone', action: CloneFlowButton }],
    menu: [
      { id: 'active-close', action: CloseFlowMenuButton },
      { id: 'active-archive', action: ArchiveFlowMenuButton },
    ],
  },
  archived: { main: [{ id: 'archive-clone', action: CloneFlowButton }] },
  closed: {
    main: [{ id: 'closed-clone', action: CloneFlowButton }],
    menu: [
      { id: 'closed-activate', action: ActivateFlowMenuButton },
      { id: 'closed-archive', action: ArchiveFlowMenuButton },
    ],
  },
  draft: {
    main: [
      { id: 'draft-settings', action: SettingsButton },
      { id: 'draft-save-publish', action: SavePublishFlowButtons },
    ],
  },
  scheduled: {
    main: [
      { id: 'scheduled-settings', action: SettingsButton },
      { id: 'scheduled-save', action: SaveFlowButton },
      { id: 'scheduled-clone', action: CloneFlowButton },
    ],
  },
  template: {},
  shared: {},
}

export function HeaderActions({ flow }: FlowActionsProps) {
  const { mode } = useFlowInteractivity()
  const { main, menu } = actionsMap[mode]

  const [menuOpen, setMenuOpen] = useState(false)

  const handleCloseMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <>
      {main?.map(({ id, action: Action }) => (
        <Action key={id} flow={flow} />
      ))}

      {!!menu?.length && (
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger asChild>
            <button type="button" className="p-1">
              <DotsIcon stroke="#7A8696" strokeWidth={2} />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="max-w-36 rounded-lg p-0 font-medium text-black-base text-xs *:px-3 *:py-3 *:text-start *:transition-colors hover:*:bg-workflow-muted"
            sideOffset={10}
            align="end"
          >
            {menu.map(({ id, action: MenuAction }) => (
              <MenuAction key={id} flow={flow} onClose={handleCloseMenu} />
            ))}
          </PopoverContent>
        </Popover>
      )}
    </>
  )
}
