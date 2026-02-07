// TODO: remover estado selectedComponent

import NiceModal from '@ebay/nice-modal-react'
import { SelectorsProvider, StylesProvider, TraitsProvider, useEditor } from '@grapesjs/react'
import type { Component } from 'grapesjs'
import { useEffect, useMemo, useState } from 'react'
import { tv } from 'tailwind-variants'
import {
  getComponentName,
  getElementHeight,
  getRightEditorTabListHeight,
  selectVisibility,
} from '@/entities/editor/lib/editor-helpers'
import {
  type EditorEventListener,
  useListenEditorEvent,
} from '@/entities/editor/lib/use-listen-editor-event'
import {
  getCurrentVisibility,
  Visibility,
  visibilityOptions,
} from '@/entities/editor/lib/visibility'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { IconsProvider } from '@/entities/icon/model/provider'
import { Code, Trash } from '@/shared/ui/icons'
import { Select } from '@/shared/ui/select'
import * as Tabs from '@/shared/ui/tabs'
import { Tooltip } from '@/shared/ui/tooltip'
import { StyleManager } from './style-manager'
import { TraitManager } from './trait-manager'

const tabs = [
  { value: 'settings', label: 'Configurações' },
  { value: 'animation', label: 'Animação' },
]

const visibilityIconButtonStyles = tv({
  base: 'p-5 text-black-base transition-colors duration-300 hover:bg-gray-100 hover:text-primary-600 [&_svg]:stroke-current',
  variants: {
    active: {
      true: 'bg-gray-100 text-primary-600',
    },
  },
})

export function SettingsDrawer() {
  const { snapshot: uiSnapshot, actions: uiActions } = useUiContext()

  const isSettingMode = uiSnapshot.rightMenuMode === 'settings'

  const [, setRenderCounter] = useState(0)
  const [showTablist, setShowTablist] = useState(isSettingMode)
  const [editorTabListHeight, setEditorTabListHeight] = useState(getRightEditorTabListHeight())
  const editor = useEditor()
  const [selectedComponent, setSelectedComponent] = useState(editor.getSelected())
  const isWrapper = selectedComponent?.attributes.type === 'wrapper'
  const removable = selectedComponent?.get('removable')
  const floatingMenu = uiSnapshot.drawerFloating
  const height = !floatingMenu ? '' : '- 183px'

  const [selectedTab, setSelectedTab] = useState(tabs[0]!.value)
  const [selectedVisibility, setSelectedVisibility] = useState<Visibility | undefined>(undefined)

  const selectedComponentClasses = useMemo<Array<string>>(
    () => (selectedComponent?.getClasses() || []) as Array<string>,
    [selectedComponent],
  )

  function handleVisibility(visibility: Visibility) {
    selectedComponent?.removeClass([
      'not-visible',
      'visible-only-desktop',
      'visible-only-mobile-portrait',
    ])

    switch (visibility) {
      case Visibility['visible-only-mobile-portrait']:
      case Visibility['visible-only-desktop']: {
        selectVisibility({ component: selectedComponent!, visibility })
        break
      }

      case 'not-visible': {
        selectedComponent?.addClass('not-visible')
        break
      }
    }

    setSelectedVisibility(visibility)
    editor.runCommand('change:visibility', { component: selectedComponent })
  }

  useEffect(() => {
    const currentVisibility = getCurrentVisibility(selectedComponentClasses)

    setSelectedVisibility(currentVisibility)
  }, [selectedComponentClasses])

  const editorVisibilityHeight = getElementHeight(document.querySelector('.cm-visibility'))

  function handleHover(component: Component, hovered: boolean) {
    editor.Layers.setLayerData(component, { hovered })
  }

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    return [
      {
        event: 'component:selected',
        callback(model: Component) {
          setSelectedComponent(model)
        },
      },
      {
        event: 'device:select',
        callback() {
          setRenderCounter((current) => current + 1)
        },
      },
    ]
  }, [])

  useListenEditorEvent(listeners)

  useEffect(() => {
    let timeout: NodeJS.Timeout

    if (isSettingMode) {
      timeout = setTimeout(() => {
        setShowTablist(true)
      }, 100)
    }

    return () => clearTimeout(timeout)
  }, [isSettingMode])

  useEffect(() => {
    if (showTablist) {
      setEditorTabListHeight(getRightEditorTabListHeight())
    }
  }, [showTablist])

  return (
    <div
      className="flex flex-col"
      style={{ height: `calc(100vh - ${editorTabListHeight}px ${height})` }}
    >
      <ul className="flex flex-wrap items-center gap-y-2 border-b border-b-gray-200 bg-gray-100 p-5">
        {selectedComponent
          ?.parents()
          ?.reverse()
          ?.map((parent) => (
            <li key={parent.ccid} className="font-semibold text-gray-500 text-xs leading-none">
              <button
                onClick={() => editor.select(parent)}
                onMouseEnter={() => handleHover(parent, true)}
                onMouseLeave={() => handleHover(parent, false)}
              >
                {getComponentName(parent)}
              </button>
              <span className="pointer-events-none mx-1">{'>'}</span>
            </li>
          ))}

        <li className="pointer-events-none font-extrabold text-black-base text-xs leading-none">
          {getComponentName(selectedComponent)}
        </li>
      </ul>

      {showTablist && (
        <Tabs.Root value={selectedTab} onValueChange={setSelectedTab}>
          <Tabs.List selectedValue={selectedTab} id="cm-right-sidebar-tablist" borderId="settings">
            {tabs.map(({ label, value }, index) => (
              <Tabs.Trigger key={value} value={value} active={value === selectedTab} index={index}>
                {label}
              </Tabs.Trigger>
            ))}

            <button
              className="ml-auto"
              onClick={() => {
                void NiceModal.show('edit-component-code')
              }}
            >
              <Code className="stroke-black-base" />
            </button>
          </Tabs.List>
        </Tabs.Root>
      )}

      <IconsProvider>
        <div
          className="hide-scrollbar h-full overflow-y-auto overflow-x-hidden"
          style={{
            maxHeight: `calc(100vh - ${editorVisibilityHeight + editorTabListHeight}px)`,
          }}
        >
          <SelectorsProvider>
            {({ selectedState, setState, states }) => {
              const parsedStates = states.map((state) => ({
                label: state.getLabel(),
                value: state.getName(),
              }))

              parsedStates.unshift()

              return selectedComponent?.is('cm-button') && selectedTab === 'settings' ? (
                <div className="my-5 flex w-full items-center gap-5 px-5">
                  <p className="flex w-[134px] font-semibold text-gray-900 text-xs">
                    Estado do botão
                  </p>
                  <Select
                    value={selectedState}
                    options={[
                      { label: 'Nenhum', value: '' },
                      { label: 'Hover', value: 'hover' },
                      { label: 'Pressionado', value: 'active' },
                    ]}
                    onValueChange={setState}
                  />
                </div>
              ) : (
                <></>
              )
            }}
          </SelectorsProvider>

          <TraitsProvider>
            {(props) =>
              selectedTab === 'settings' ? <TraitManager type="specific" {...props} /> : <></>
            }
          </TraitsProvider>
          <StylesProvider>
            {(props) => (selectedTab === 'settings' ? <StyleManager {...props} /> : <></>)}
          </StylesProvider>
          <TraitsProvider>
            {(props) =>
              selectedTab === 'advanced' ? <TraitManager type="default" {...props} /> : <></>
            }
          </TraitsProvider>
          <TraitsProvider>
            {(props) =>
              selectedTab === 'animation' ? <TraitManager type="animation" {...props} /> : <></>
            }
          </TraitsProvider>
        </div>
      </IconsProvider>

      {!isWrapper && (
        <div className="cm-visibility flex items-center border-t border-t-gray-300 bg-white">
          <p className="pointer-events-none w-full px-5 py-6 font-extrabold text-black-base text-xs">
            Visibilidade
          </p>

          <ul className="flex items-center">
            {visibilityOptions.map(({ icon, id, label }) => (
              <li key={id}>
                <Tooltip message={label}>
                  <button
                    className={visibilityIconButtonStyles({
                      active: selectedVisibility === id,
                    })}
                    onClick={() => handleVisibility(id)}
                  >
                    {icon}
                  </button>
                </Tooltip>
              </li>
            ))}

            {!isWrapper && removable !== false && (
              <li>
                <Tooltip message="Remover">
                  <button
                    className={visibilityIconButtonStyles()}
                    onClick={() => {
                      editor.runCommand('tlb-delete')
                      uiActions.setShowRightMenu(false)
                    }}
                  >
                    <Trash />
                  </button>
                </Tooltip>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
