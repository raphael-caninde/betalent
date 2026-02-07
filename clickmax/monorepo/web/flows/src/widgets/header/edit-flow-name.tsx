import { useEffect, useRef, useState } from 'react'
import { useEditWorkflowMutation } from '@/entities/workflow/model/hooks/use-edit-workflow-mutation'
import { useGetWorkflowQuery } from '@/entities/workflow/model/hooks/use-get-workflow-query'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Edit } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'

export function EditFlowName() {
  const { data: workflow } = useGetWorkflowQuery()
  const { mutate } = useEditWorkflowMutation()
  const [editMode, setEditMode] = useState(false)
  const [name, setName] = useState(workflow?.name)
  const inputRef = useRef<HTMLInputElement>(null)
  const { interactive, mode } = useFlowInteractivity()

  useEffect(() => {
    setName(workflow?.name)
  }, [workflow?.name])

  useEffect(() => {
    if (editMode) {
      inputRef.current?.focus()
    }
  }, [editMode])

  function save() {
    setEditMode(false)
    if (!workflow || !name) {
      setName(workflow?.name)
      return
    }

    if (mode === 'shared') return

    mutate({
      flowId: workflow.id,
      body: { name, steps: workflow.steps },
    })
  }

  return (
    <Tooltip
      arrow
      arrowClassName="fill-gray-200"
      className="border-none bg-gray-200 py-2 font-semibold text-lg"
      message={<span className="font-semibold text-sm">{name}</span>}
      disabled={editMode}
    >
      <div className="flex min-w-0 items-center gap-2">
        <input
          ref={inputRef}
          value={name}
          type="text"
          disabled={!editMode}
          className="min-w-0 max-w-max text-ellipsis bg-transparent font-semibold text-[18px] text-black-base outline-none"
          size={name?.length || 2}
          onChange={(e) => setName(e.target.value)}
          onBlur={save}
        />
        {interactive ? (
          <button type="button" onClick={() => setEditMode((current) => !current)}>
            <Edit />
          </button>
        ) : null}
      </div>
    </Tooltip>
  )
}
