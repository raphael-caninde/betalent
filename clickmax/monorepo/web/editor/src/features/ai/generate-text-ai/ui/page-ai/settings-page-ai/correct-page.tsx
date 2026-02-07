import type { Editor } from 'grapesjs'
import { ReactTyped } from 'react-typed'
import { useTextAIContext } from '@/entities/ai/model/context'
import { Button } from '@/shared/ui/button'
import { CheckMarkCircle, Loader } from '@/shared/ui/icons'

interface CorrectPageProps {
  editor: Editor
  loading: boolean
  setLoading: (loading: boolean) => void
  handleClose(): void
}

export const CorrectPage = ({ editor, loading, setLoading, handleClose }: CorrectPageProps) => {
  const { actions: textAIActions } = useTextAIContext()

  async function handleGenerateCorrectPage() {
    try {
      setLoading(true)
      const { data: response, isSuccess } = await textAIActions.getText({
        input: editor.getHtml(),
        changeType: 'correctPage',
      })

      if (isSuccess && response) {
        const contentTranslated = `${response}<style>${
          editor.getCss({ keepUnusedStyles: true }) || ''
        }</style>`
        editor.Css.clear()
        editor.setComponents(contentTranslated.trim())
        setLoading(false)
        handleClose()
      }
      setLoading(false)
    } catch (_e) {
      setLoading(false)
    }
  }

  return (
    <div className="w-full flex-col p-6">
      <div className="flex flex-col gap-8 rounded-t-3xl bg-[#F8F9FA] p-4">
        <div className="flex gap-2">
          <CheckMarkCircle />
          <h3 className="font-medium text-gray-800 text-sm">Corrigir ortografia e gramática</h3>
        </div>

        {!loading ? (
          <p className="font-manrope font-medium text-gray-600 text-xs">
            Esta ação irá modificar todos os textos da página, exceto os textos contidos em imagens.
            <strong className="font-bold font-manrope text-gray-600 text-xs">
              Isso pode levar alguns instantes.
            </strong>
          </p>
        ) : (
          <div className="flex items-center gap-4">
            <p className="font-manrope font-medium text-base text-gray-500">
              <ReactTyped
                strings={['Estamos corrigindo o conteúdo. Por favor, aguarde...']}
                typeSpeed={40}
              />
            </p>

            <Loader className="animate-spin text-primary-700" />
          </div>
        )}
      </div>
      <div className="flex justify-end rounded-b-3xl border-t border-t-gray-200 bg-[#F8F9FA] p-4">
        <Button
          color="primary"
          variant="solid"
          className="flex h-[40px] max-w-[162px] items-center justify-center gap-2 font-manrope font-semibold text-[13px] leading-[15.6px]"
          disabled={loading}
          onClick={() => void handleGenerateCorrectPage()}
        >
          {loading ? 'Corrigindo...' : 'Corrigir conteúdo'}
        </Button>
      </div>
    </div>
  )
}
