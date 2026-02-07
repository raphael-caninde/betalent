import type { EditorProps } from '@monaco-editor/react'
import Editor from '@monaco-editor/react'
import copy from 'copy-to-clipboard'
import { cn } from '@/shared/lib/classnames'
import { Copy } from '@/shared/ui/icons'

export type CodeFieldProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & {
  language: string
  onChange?: EditorProps['onChange']
  clean?: boolean
  label?: React.ReactNode
  padding?: number
}

const defOptions: EditorProps['options'] = {
  minimap: { enabled: false },
  lineNumbers: 'off',
  scrollBeyondLastLine: false,
  contextmenu: false,
  fixedOverflowWidgets: true,
  showFoldingControls: 'always',
  suggestOnTriggerCharacters: false,
  lineDecorationsWidth: 0,
  renderLineHighlight: 'none',
  wordWrapOverride1: 'off',
  tabSize: 2,
  scrollbar: {
    verticalScrollbarSize: 8,
    horizontal: 'hidden',
  },
}

export function CodeField({
  value,
  label,
  language,
  onChange,
  clean,
  readOnly,
  padding,
  className,
}: CodeFieldProps) {
  const defValue = typeof value === 'string' ? value : JSON.stringify(value, null, 2)

  return (
    <div className="h-full w-full">
      <div className="mb-1 flex gap-1">
        {!!label && (
          <h2 className="max-w-max rounded-lg bg-[#1e1e1e] px-4 py-2 font-semibold text-primary-200 text-xs">
            {label}
          </h2>
        )}

        <button
          className="flex items-center gap-2 rounded-lg bg-[#1e1e1e] px-4 py-2 font-semibold text-white text-xs"
          onClick={() => copy(defValue)}
        >
          <Copy className="text-white" /> Copiar
        </button>
      </div>

      <Editor
        defaultLanguage={language}
        defaultValue={defValue}
        loading="Carregando ..."
        theme="vs-dark"
        className={cn('min-h-[200px]', className)}
        options={{
          ...defOptions,
          readOnly,
          ...(clean && {
            overviewRulerLanes: 0,
            selectOnLineNumbers: false,
            folding: false,
            matchBrackets: 'never',
          }),
          ...(padding !== undefined && {
            lineDecorationsWidth: padding * 2,
            padding: {
              top: padding,
              bottom: padding,
            },
          }),
        }}
        onChange={onChange}
        onMount={(editor) => {
          let formatDone = false
          const format = () => void editor.getAction('editor.action.formatDocument')?.run()

          editor.onDidChangeModelLanguageConfiguration(format)
          editor.onDidScrollChange(() => {
            if (!formatDone) {
              formatDone = true
              void format()
            }
          })

          setTimeout(format, 100)
        }}
      />
    </div>
  )
}
