// TODO: remover estado selectedComponent

import { SelectorsProvider, useEditor } from '@grapesjs/react'
import type { Component } from 'grapesjs'
import { useEffect, useMemo, useState } from 'react'
import { tv } from 'tailwind-variants'
import {
  getComponentName,
  getRightCheckoutEditorTabListHeight,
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
import { PaymentHttpClient } from '@/shared/api/http-client'
import { PaymentRepositoryImpl } from '@/shared/api/payment-repository'
import { cn } from '@/shared/lib/classnames'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { ArrowLeft, Cart, Trash } from '@/shared/ui/icons'
import { Select } from '@/shared/ui/select'
import * as Tabs from '@/shared/ui/tabs'
import { Tooltip } from '@/shared/ui/tooltip'
import { ConfigCheckoutContainer, ConfigCheckoutManager } from './config-manager'
import { useCheckoutContext } from './use-checkout-context/use-ui-context'

const tabs = [
  { value: 'settings', label: 'Configurar' },
  /* { value: 'model', label: 'Modelos' }, */
]

const visibilityIconButtonStyles = tv({
  base: 'p-5 text-black-base transition-colors duration-300 hover:bg-gray-100 hover:text-primary-600 [&_svg]:stroke-current',
  variants: {
    active: {
      true: 'bg-gray-100 text-primary-600',
    },
  },
})

export type ConfigCheckoutModeTypes =
  | 'index'
  | 'general'
  | 'steps'
  | 'product'
  | 'address'
  | 'payment-methods'
  | 'history'
  | 'order-bumps'
  | 'buttons'
  | 'loading'

const configModeNames = {
  index: 'index',
  general: 'Configurar estilos',
  steps: 'Etapas do checkout',
  product: 'Produto',
  address: 'Opções de endereço',
  'payment-methods': 'Métodos de pagamento',
  history: 'Resumo da compra',
  'order-bumps': 'Order bumps',
  buttons: 'Botões',
  loading: 'Carregamento',
}

const previewOptions = {
  '1': [{ value: '1/1', label: 'Etapa 1' }],
  '2': [
    { value: '1/2', label: 'Etapa 1 de 2' },
    { value: '2/2', label: 'Etapa 2 de 2' },
  ],
  '3': [
    { value: '1/3', label: 'Etapa 1 de 3' },
    { value: '2/3', label: 'Etapa 2 de 3' },
    { value: '3/3', label: 'Etapa 3 de 3' },
  ],
}

export function SettingsDrawerCheckout() {
  const { snapshot: uiSnapshot, actions: uiActions } = useUiContext()
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  const isSettingMode = uiSnapshot.rightMenuMode === 'settings'

  const [, setRenderCounter] = useState(0)
  const [configMode, setConfigMode] = useState<ConfigCheckoutModeTypes>('index')
  const [showTablist, setShowTablist] = useState(isSettingMode)
  const [editorTabListHeight, setEditorTabListHeight] = useState(
    getRightCheckoutEditorTabListHeight(),
  )
  const editor = useEditor()
  const [selectedComponent, setSelectedComponent] = useState(editor.getSelected())
  const isWrapper = selectedComponent?.attributes.type === 'wrapper'
  const removable = selectedComponent?.get('removable')

  const [selectedTab, setSelectedTab] = useState(tabs[0]!.value)
  const [selectedVisibility, setSelectedVisibility] = useState<Visibility | undefined>(undefined)

  const iscConfigModeIndex = configMode === 'index'

  const selectedComponentClasses = useMemo<Array<string>>(
    () => (selectedComponent?.getClasses() || []) as Array<string>,
    [selectedComponent],
  )

  function handleHover(component: Component, hovered: boolean) {
    editor.Layers.setLayerData(component, { hovered })
  }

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

  useEffect(() => {
    if (checkoutSnapshot.steps.stepsLength === '1') {
      checkoutActions.setValue('steps.preview', '1/1')
    } else if (checkoutSnapshot.steps.stepsLength === '2') {
      checkoutActions.setValue('steps.preview', '1/2')
    } else {
      checkoutActions.setValue('steps.preview', '1/3')
    }
  }, [checkoutSnapshot.steps.stepsLength])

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

  const repo = useMemo(() => new PaymentRepositoryImpl({ httpClient: PaymentHttpClient }), [])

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
    if (configMode === 'index') {
      setShowTablist(true)
    } else {
      setShowTablist(false)
    }
  }, [configMode])

  useEffect(() => {
    if (showTablist) {
      setEditorTabListHeight(getRightEditorTabListHeight())
    }
  }, [showTablist])

  useEffect(() => {
    if (uiSnapshot.rightMenuMode === 'settings-summary') {
      setConfigMode('history')
    } else {
      setConfigMode('index')
    }
  }, [uiSnapshot.rightMenuMode])

  useEffect(() => {
    if (selectedComponent?.getName() === 'Checkout conteúdo') {
      const queryParams = getCurrentQueryParams()
      const pageId = queryParams.get('pageId')!

      const fetchData = async () => {
        try {
          const response = await repo.getCheckoutStyle({
            pageId: pageId,
          })
          checkoutActions.setAllValues(response.data.configs)
          checkoutActions.setValue('opt.pageId', pageId)
        } catch (_e) {
          /* empty */
        }
      }

      void fetchData()
    }
  }, [checkoutActions, checkoutSnapshot, repo, selectedComponent])

  return (
    <>
      <ul className="flex flex-wrap items-center gap-y-2 border-b border-b-gray-200 bg-gray-100 p-5">
        {selectedComponent
          ?.parents()
          ?.reverse()
          ?.map((parent) => (
            <li key={parent.ccid} className="font-semibold text-gray-500 text-xs leading-none">
              <button
                onClick={() => {
                  if (parent.getName() !== 'Checkout') {
                    uiActions.setShowRightCheckoutMenu(false)
                    uiActions.setShowRightMenu(true)
                    editor.select(parent)
                  }
                }}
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
      <div className="flex h-[67px] items-center justify-start gap-4 bg-[#f8f9fa] px-4">
        {iscConfigModeIndex ? (
          <div>
            <Cart />
          </div>
        ) : (
          <button
            onClick={() => {
              setConfigMode('index')
            }}
          >
            <ArrowLeft className="stroke-gray-400" />
          </button>
        )}

        <h4
          className={cn('font-bold font-manrope text-gray-900 text-lg leading-[19px]', {
            'text-gray-400': !iscConfigModeIndex,
          })}
        >
          Checkout
        </h4>
        {configMode !== 'index' && (
          <h4 className={cn('font-bold font-manrope text-gray-900 text-lg leading-[19px]')}>
            {configModeNames[configMode]}
          </h4>
        )}
      </div>
      <div
        className="flex flex-col"
        style={{ height: `calc(100vh - ${editorTabListHeight}px - 183px)` }}
      >
        {checkoutSnapshot.steps.stepsLength && checkoutSnapshot.steps.stepsLength !== '1' && (
          <div className="flex h-[72px] w-full items-center gap-5 bg-gray-100 p-4">
            <h5 className="flex w-[134px] font-semibold text-gray-900 text-xs">Prévia</h5>

            <div className="w-full flex-1">
              <Select
                options={previewOptions[checkoutSnapshot.steps.stepsLength]}
                value={checkoutSnapshot.steps.preview}
                onValueChange={(e) => {
                  checkoutActions.setValue('steps.preview', e)
                }}
              />
            </div>
          </div>
        )}

        <ConfigCheckoutContainer configMode={configMode} />

        {showTablist && configMode === 'index' && (
          <Tabs.Root value={selectedTab} onValueChange={setSelectedTab}>
            <Tabs.List
              selectedValue={selectedTab}
              id="cm-right-checkout-sidebar-tablist"
              borderId="settings"
            >
              {tabs.map(({ label, value }, index) => (
                <Tabs.Trigger
                  key={value}
                  value={value}
                  active={value === selectedTab}
                  index={index}
                >
                  {label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Tabs.Root>
        )}

        <IconsProvider>
          <div
            className="hide-scrollbar overflow-y-auto overflow-x-hidden"
            style={{
              maxHeight: `calc(100vh - ${331}px)`,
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

            {selectedTab === 'settings' && iscConfigModeIndex ? (
              <ConfigCheckoutManager
                handleConfigMode={setConfigMode}
                hasProduct={!!checkoutSnapshot?.product?.id}
              />
            ) : (
              <></>
            )}
          </div>
        </IconsProvider>

        {!isWrapper && (
          <div className="cm-visibility-checkout absolute bottom-0 z-50 flex w-full items-center border-t border-t-gray-300 bg-white">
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
    </>
  )
}
