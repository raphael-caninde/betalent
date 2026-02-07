'use client'

import { useEditor } from '@tiptap/react'
import { getExtensions } from './Extensions/get-extensions'
import { cn } from '@/utils/classnames'
import { debounce } from 'lodash'
import { useEffect, useRef, useState } from 'react'

const extensions = getExtensions()

export function useEmailEditor (
  content = '',
  onUpdate
) {
  const debouncedUpdate = useRef(debounce((props) => {
    onUpdate?.(props)
  }, 300)).current

  const editor = useEditor({
    extensions,
    autofocus: true,
    immediatelyRender: true,
    content,
    editorProps: {
      attributes: {
        class: cn('flex flex-col bg-white border rounded-2xl border-gray-300 focus:outline-none min-h-[720px] max-h-[720px] overflow-auto max-w-[936px] pb-5 px-4 pt-6 cursor-text'),
      },
    },
    onUpdate (props) {
      debouncedUpdate(props)
    },
  })

  const [activeBlock, setActiveBlock] = useState('paragraph')

  useEffect(() => {
    const setCheckBlock = block =>
      activeBlock !== block && setActiveBlock(block)

    if (editor.isActive('customLink')) setCheckBlock('customLink')
    else if (editor.isActive('customImage')) setCheckBlock('customImage')
    else if (editor.isActive('customDivider')) setCheckBlock('customDivider')
    else setCheckBlock('paragraph')
  }, [editor.state])

  return { editor, activeBlock, setActiveBlock }
}
