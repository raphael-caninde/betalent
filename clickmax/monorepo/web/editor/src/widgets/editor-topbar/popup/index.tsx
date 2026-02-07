import { useEditor } from '@grapesjs/react'
import type { Component } from 'grapesjs'
import { useState } from 'react'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { toast } from '@/shared/lib/toast'
import { EyeHidden, EyeVisible, Popupicon, SettingsEdit } from '@/shared/ui/icons'
import '../../../../assets/styles/main.scss'

export function Popup() {
  const [isToolboxVisible, setisToolboxVisible] = useState(false)

  return (
    <>
      <button
        className="group flex w-[63px] items-center gap-1 font-manrope font-semibold text-[#494B4F] text-[11px] leading-4 hover:text-primary-800"
        onClick={() => {
          setisToolboxVisible((prev) => !prev)
        }}
      >
        <Popupicon className="h-5 w-5 stroke-[#494B4F] group-hover:stroke-primary-800" />
        Pop-up
      </button>

      <PopupToolBox isToolboxVisible={isToolboxVisible} setisToolboxVisible={setisToolboxVisible} />
    </>
  )
}

interface ToolboxProps {
  isToolboxVisible: boolean
  setisToolboxVisible: (isToolboxVisible: boolean) => void
}

export function PopupToolBox({ isToolboxVisible, setisToolboxVisible }: ToolboxProps) {
  const { state, actions: uiActions } = useUiContext()
  const editor = useEditor()

  function handlePopupClick() {
    setisToolboxVisible(false)
  }

  function handleConfigPopupClick() {
    handleSelect('popup', true)
    const parentEl = editor
      .getComponents()
      ?.find((component: Component) => component.getEl()?.classList?.contains('cm-popup'))
    const childComponents = parentEl.get('components')
    const modal = childComponents?.find((child: Component) => {
      return child.getEl()?.classList?.contains('cm-popup-modal')
    })
    editor.select(modal)
    uiActions.setRightMenuMode('settings')
    setisToolboxVisible(false)
  }

  const componentToAddChild = editor?.getWrapper()

  const popupAlreadyCreated = editor
    .getComponents()
    ?.find((component: Component) => component.getEl()?.classList?.contains('cm-popup'))
  const popUpClassIsVisible = !popupAlreadyCreated?.getClasses()?.includes('not-visible')

  function handleSelect(param: string, popupState: boolean): void {
    uiActions.setPopupVisible(popupState)

    if (state.popupVisible === false && popupAlreadyCreated && popUpClassIsVisible) {
      popupAlreadyCreated.addClass('not-visible')
      return
    }

    if (state.popupVisible && popupAlreadyCreated && popUpClassIsVisible) return

    if (state.popupVisible === true) {
      if (popupAlreadyCreated) {
        popupAlreadyCreated.removeClass('not-visible')
        return
      }

      if (!componentToAddChild) {
        toast({
          type: 'error',
          title: 'Oops!',
          description:
            'Um elemento no canvas precisa estar selecionado para que o item seja adicionado',
          options: { duration: 5000 },
        })

        return
      }

      const parent = componentToAddChild.parent()
      const blockContent = editor.Blocks.get(param).getContent() as string
      const selectedElement = componentToAddChild.getEl()

      if (!selectedElement) return

      const elementToCheckIfIsVoid = document.createElement(selectedElement.tagName)

      const isVoidElement =
        componentToAddChild.get('void') || componentToAddChild.get('appendable') === false
      elementToCheckIfIsVoid.outerHTML.indexOf('></') === -1

      if (isVoidElement) {
        parent?.append(blockContent)
      } else {
        componentToAddChild?.append(blockContent)
      }
      uiActions.setShowRightMenu(false)
      uiActions.setLeftMenuMode(null)
    }
  }

  return (
    <>
      {isToolboxVisible && (
        <div className="absolute z-50 mt-40 flex h-24 w-56 flex-col justify-center rounded-2xl bg-white">
          <div
            className="flex h-14 cursor-pointer items-center rounded-t-2xl pl-6 font-semibold text-sm hover:bg-gray-100"
            onClick={() => handlePopupClick()}
          >
            {popupAlreadyCreated && popUpClassIsVisible ? (
              <div
                onClick={() => {
                  handleSelect('popup', false)
                }}
                className="flex"
              >
                <EyeHidden className="mr-4 stroke-current" />
                Esconder pop-up
              </div>
            ) : (
              <div
                onClick={() => {
                  handleSelect('popup', true)
                }}
                className="flex"
              >
                <EyeVisible className="mr-4 stroke-current" />
                Mostrar pop-up
              </div>
            )}
          </div>
          <div
            className="flex h-14 cursor-pointer items-center rounded-b-2xl pl-6 font-semibold text-sm hover:bg-gray-100"
            onClick={() => handleConfigPopupClick()}
          >
            <SettingsEdit className="mr-4 stroke-current" />
            Configurar pop-up
          </div>
        </div>
      )}
    </>
  )
}
