import {
  type UseComboboxReturnValue,
  type UseMultipleSelectionProps,
  type UseMultipleSelectionReturnValue,
  useCombobox,
  useMultipleSelection,
} from 'downshift'
import type { JSX, ReactNode } from 'react'
import { createContext, useContext, useMemo, useState } from 'react'

export interface Item {
  id: string
  value: string
}

export const ComboboxContext = createContext<
  | (UseComboboxReturnValue<Item> &
      UseMultipleSelectionReturnValue<Item> & {
        items: Item[]
      })
  | null
>(null)

export function useComboboxContext() {
  const context = useContext(ComboboxContext)
  if (!context) throw new Error('useComboboxContext must be used within a <ComboboxRoot />')
  return context
}

export interface SelectWithSearchRootProps extends UseMultipleSelectionProps<Item> {
  children: ReactNode
  items: Item[]
  selectedItems?: Item[]
  onChange: (items: Item[]) => void
  onCreate?: (value: string) => void
  onInputChange?: (value: string) => void
}

export function SelectWithSearchRoot({
  items,
  selectedItems,
  onChange,
  onInputChange,
  onCreate,
  children,
  ...downshiftProps
}: SelectWithSearchRootProps): JSX.Element {
  const [inputTerm, setInputTerm] = useState('')
  const [internalSelectedItems, setInternalSelectedItems] = useState<Item[]>([])

  const isControlled = selectedItems !== undefined
  const currentSelectedItems = isControlled ? selectedItems : internalSelectedItems

  const getFilteredItems = (selectedItems: Item[], inputValue: string) => {
    const lower = inputValue.toLowerCase()
    return items.filter(
      (item) =>
        !selectedItems.some((selected) => selected.id === item.id) &&
        item.value.toLowerCase().startsWith(lower),
    )
  }

  const multipleSelection = useMultipleSelection<Item>({
    ...downshiftProps,
    selectedItems: currentSelectedItems,
    onSelectedItemsChange: ({ selectedItems: newSelectedItems }) => {
      if (newSelectedItems) {
        if (isControlled) {
          onChange(newSelectedItems)
        } else {
          setInternalSelectedItems(newSelectedItems)
          onChange(newSelectedItems)
        }
      }
    },
    stateReducer: (_, actionAndChanges) => {
      const { type, changes } = actionAndChanges
      switch (type) {
        case useMultipleSelection.stateChangeTypes.FunctionRemoveSelectedItem:
          return { ...changes }
        default:
          return changes
      }
    },
  })

  const filteredItems = useMemo(
    () => getFilteredItems(currentSelectedItems, inputTerm),
    [items, inputTerm, currentSelectedItems],
  )

  const combobox = useCombobox<Item>({
    onInputValueChange: ({ inputValue }) => {
      setInputTerm(inputValue ?? '')
      if (onInputChange) {
        onInputChange(inputValue ?? '')
      }
    },
    items: filteredItems,
    inputValue: inputTerm,
    selectedItem: null,
    itemToString: (item) => (item ? item.value : ''),
    stateReducer: (state, actionAndChanges) => {
      const { type, changes } = actionAndChanges
      switch (type) {
        case useCombobox.stateChangeTypes.InputChange:
          return {
            ...changes,
            userInput: changes.inputValue,
          }
        case useCombobox.stateChangeTypes.InputBlur:
          return {
            ...changes,
            highlightedIndex: state.highlightedIndex,
            inputValue: '',
          }
        case useCombobox.stateChangeTypes.InputKeyDownEnter:
        case useCombobox.stateChangeTypes.ItemClick:
          return {
            ...changes,
            highlightedIndex: state.highlightedIndex,
            isOpen: true,
          }
        default:
          return changes
      }
    },
    onSelectedItemChange: ({ selectedItem }) => {
      if (selectedItem && !currentSelectedItems.some((item) => item.id === selectedItem.id)) {
        const newSelectedItems = [...currentSelectedItems, selectedItem]
        if (isControlled) {
          onChange(newSelectedItems)
        } else {
          setInternalSelectedItems(newSelectedItems)
          onChange(newSelectedItems)
        }
        combobox.openMenu()
        setInputTerm('')
      }
    },
    onStateChange: ({ type, selectedItem }) => {
      if (
        (type === useCombobox.stateChangeTypes.InputKeyDownEnter ||
          type === useCombobox.stateChangeTypes.ItemClick) &&
        selectedItem &&
        onCreate &&
        !items.some((item) => item.id === selectedItem.id)
      ) {
        onCreate(selectedItem.value)
      }
    },
  })

  return (
    <ComboboxContext.Provider value={{ ...combobox, ...multipleSelection, items: filteredItems }}>
      {children}
    </ComboboxContext.Provider>
  )
}
